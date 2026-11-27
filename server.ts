import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AgentHttpError, runSafariAgentChat } from './src/server/safariAgent.ts';
import { validateAgentChatRequest } from './src/server/safariAgentTools.ts';
import {
  clearDeskLogs,
  deleteDeskLog,
  patchDeskLog,
  readDeskLogsFromFile,
  upsertDeskLogs,
  type DeskLogPatchPayload,
} from './src/server/crmDispatchStore.ts';
import {
  collectDevDiagnosticsSnapshot,
  type DiagnosticLogEntry,
} from './src/server/diagnostics.ts';
import {
  claimInitialAdminPasscode,
  getAdminAuthStatus,
  issueAdminToken,
  revokeAdminToken,
  verifyAdminPasscode,
  verifyAdminToken,
} from './src/server/adminAuth.ts';
import { CANONICAL_SITE_URL, generateSitemapXml } from './src/utils/sitemap.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';
  const port = isProd ? Number(process.env.PORT) || 3000 : 3000;
  const startedAt = new Date().toISOString();
  let viteInitStatus: 'initializing' | 'ready' | 'failed' | 'production' = isProd
    ? 'production'
    : 'initializing';
  let viteInitError: string | null = null;
  const serverLogs: DiagnosticLogEntry[] = [
    {
      id: 'srv-boot',
      timestamp: startedAt,
      severity: 'info',
      category: 'server',
      source: 'server.ts',
      message: `Express server initialized on port ${port} (${isProd ? 'production' : 'development'} mode).`,
    },
  ];

  const pushServerLog = (entry: Omit<DiagnosticLogEntry, 'id' | 'timestamp'>) => {
    serverLogs.push({
      id: `srv-${Date.now()}-${serverLogs.length}`,
      timestamp: new Date().toISOString(),
      ...entry,
    });
    if (serverLogs.length > 50) {
      serverLogs.splice(0, serverLogs.length - 50);
    }
  };

  app.use(express.json({ limit: '1mb' }));

  const requireAdmin = (req: Request, res: Response, next: () => void) => {
    const authHeader = req.headers.authorization;
    if (!verifyAdminToken(authHeader)) {
      res.status(401).json({
        error: 'Admin authentication is required for this resource.',
        code: 'UNAUTHORIZED',
      });
      return;
    }
    next();
  };

  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    const xml = generateSitemapXml({ baseUrl: CANONICAL_SITE_URL });
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send(xml);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      agentConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.get('/api/admin/status', (req: Request, res: Response) => {
    res.json(getAdminAuthStatus(req.headers.authorization));
  });

  app.post('/api/admin/claim', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
      passcode?: string;
      confirmPasscode?: string;
    };
    const result = claimInitialAdminPasscode(
      body.passcode ?? '',
      body.confirmPasscode ?? ''
    );
    if (!result.ok) {
      res.status(result.status).json({
        error: result.error,
        code: result.status === 409 ? 'ALREADY_CONFIGURED' : 'INVALID_REQUEST',
      });
      return;
    }
    const { token, expiresAt } = issueAdminToken();
    res.status(201).json({ token, expiresAt });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const status = getAdminAuthStatus(req.headers.authorization);
    if (status.requiresSetup) {
      res.status(409).json({
        error: 'No admin passcode has been claimed yet. Complete first-run setup.',
        code: 'SETUP_REQUIRED',
      });
      return;
    }
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
      passcode?: string;
    };
    if (!verifyAdminPasscode(body.passcode ?? '')) {
      res.status(401).json({
        error: 'Incorrect admin passcode.',
        code: 'INVALID_CREDENTIALS',
      });
      return;
    }
    const { token, expiresAt } = issueAdminToken();
    res.json({ token, expiresAt });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    revokeAdminToken(req.headers.authorization);
    res.json({ ok: true });
  });

  app.get('/api/diagnostics', requireAdmin, async (req: Request, res: Response) => {
    const runTypecheck = req.query.runTypecheck === '1';
    try {
      const snapshot = await collectDevDiagnosticsSnapshot({
        projectRoot: __dirname,
        port,
        nodeEnv: process.env.NODE_ENV || 'development',
        startedAt,
        viteInitStatus,
        viteInitError,
        serverLogs,
        runTypecheck,
      });
      res.json(snapshot);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to collect diagnostics.';
      res.status(500).json({
        error: msg,
        code: 'DIAGNOSTICS_ERROR',
      });
    }
  });

  app.post('/api/bookings/intake', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
      record?: unknown;
    };
    const { added } = upsertDeskLogs(body.record ?? req.body);
    if (added.length === 0) {
      res.status(400).json({
        error: 'Valid booking intake record payload is required.',
        code: 'INVALID_REQUEST',
      });
      return;
    }
    res.status(201).json({ accepted: true, count: added.length });
  });

  app.get('/api/agent/desk-logs', requireAdmin, (_req: Request, res: Response) => {
    const records = readDeskLogsFromFile();
    res.json({ records });
  });

  app.post('/api/agent/desk-logs', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as { record?: unknown; records?: unknown } | undefined;
    const payload = body?.records ?? body?.record ?? req.body;
    const { added, records } = upsertDeskLogs(payload);
    if (added.length === 0) {
      res.status(400).json({
        error: 'Valid CRM or Dispatch record payload is required.',
        code: 'INVALID_REQUEST',
      });
      return;
    }
    res.status(201).json({ addedCount: added.length, records });
  });

  app.patch('/api/agent/desk-logs/:id', requireAdmin, (req: Request, res: Response) => {
    const recordId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!recordId) {
      res.status(400).json({
        error: 'Record ID is required.',
        code: 'INVALID_REQUEST',
      });
      return;
    }
    const rawBody = (req.body && typeof req.body === 'object' ? req.body : {}) as DeskLogPatchPayload;
    const { updated, records } = patchDeskLog(recordId, rawBody);
    if (!updated) {
      res.status(404).json({
        error: 'CRM or Dispatch record not found.',
        code: 'NOT_FOUND',
      });
      return;
    }
    res.json({ record: updated, records });
  });

  app.delete('/api/agent/desk-logs/:id', requireAdmin, (req: Request, res: Response) => {
    const recordId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!recordId) {
      res.status(400).json({
        error: 'Record ID is required.',
        code: 'INVALID_REQUEST',
      });
      return;
    }
    const { removed, records } = deleteDeskLog(recordId);
    res.json({ removed, records });
  });

  app.delete('/api/agent/desk-logs', requireAdmin, (_req: Request, res: Response) => {
    const records = clearDeskLogs();
    res.json({ records });
  });

  app.post('/api/agent/chat', async (req: Request, res: Response) => {
    const validated = validateAgentChatRequest(req.body);
    if (!validated.valid) {
      res.status(400).json({
        error: validated.error ?? 'Invalid request payload.',
        code: 'INVALID_REQUEST',
      });
      return;
    }

    try {
      const result = await runSafariAgentChat({
        messages: validated.messages,
        context: validated.context,
      });
      if (Array.isArray(result.executions) && result.executions.length > 0) {
        upsertDeskLogs(result.executions);
      }
      res.json(result);
    } catch (err) {
      if (err instanceof AgentHttpError) {
        res.status(err.status).json({
          error: err.message,
          code: err.code,
        });
        return;
      }
      res.status(500).json({
        error: 'Unexpected error generating safari recommendation.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  if (isProd) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    let viteMiddleware:
      | ((req: Request, res: Response, next: (err?: unknown) => void) => void)
      | null = null;

    const viteReady = import('vite')
      .then(({ createServer: createViteServer }) =>
        createViteServer({
          server: {
            middlewareMode: true,
            allowedHosts: true,
            hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
          },
          appType: 'spa',
        })
      )
      .then((vite) => {
        viteInitStatus = 'ready';
        viteMiddleware = vite.middlewares as unknown as (
          req: Request,
          res: Response,
          next: (err?: unknown) => void
        ) => void;
        pushServerLog({
          severity: 'info',
          category: 'server',
          source: 'vite',
          message: 'Vite dev middleware initialized cleanly (SPA + Tailwind CSS v4).',
        });
      });

    viteReady.catch((err) => {
      viteInitStatus = 'failed';
      viteInitError =
        err instanceof Error ? `${err.message}${err.stack ? `\n${err.stack}` : ''}` : String(err);
      pushServerLog({
        severity: 'error',
        category: 'server',
        source: 'vite',
        message: `Failed to initialize Vite dev middleware: ${
          err instanceof Error ? err.message : String(err)
        }`,
      });
      console.error('Failed to initialize Vite dev middleware:', err);
    });

    app.use((req, res, next) => {
      if (viteMiddleware) {
        viteMiddleware(req, res, next);
        return;
      }
      viteReady
        .then(() => {
          if (viteMiddleware) {
            viteMiddleware(req, res, next);
          } else {
            next();
          }
        })
        .catch(next);
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Cradle and Trails server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
