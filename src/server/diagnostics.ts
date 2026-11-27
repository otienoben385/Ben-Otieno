import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export type DiagnosticSeverity = 'info' | 'warning' | 'error';

export type DiagnosticCategory = 'server' | 'build' | 'env' | 'modules';

export interface DiagnosticLogEntry {
  id: string;
  timestamp: string;
  severity: DiagnosticSeverity;
  category: DiagnosticCategory;
  source: string;
  code?: string;
  file?: string;
  line?: number;
  column?: number;
  message: string;
}

export interface EnvVariableStatus {
  key: string;
  scope: 'server' | 'client' | 'runtime';
  requiredFor: string;
  configured: boolean;
  preview: string;
  isSecret: boolean;
}

export interface ModuleResolutionEntry {
  specifier: string;
  kind: 'npm-package' | 'project-file' | 'directory';
  resolved: boolean;
  resolvedPath: string | null;
  error: string | null;
}

export interface StartupPreflightCheck {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface TypecheckScanResult {
  ran: boolean;
  passed: boolean;
  durationMs: number;
  errorCount: number;
  errors: DiagnosticLogEntry[];
  rawOutput: string;
}

export interface DevDiagnosticsSnapshot {
  generatedAt: string;
  server: {
    pid: number;
    nodeVersion: string;
    port: number;
    nodeEnv: string;
    uptimeSeconds: number;
    startedAt: string;
    viteInitStatus: 'initializing' | 'ready' | 'failed' | 'production';
    viteInitError: string | null;
  };
  envStatus: EnvVariableStatus[];
  moduleResolutions: ModuleResolutionEntry[];
  startupChecks: StartupPreflightCheck[];
  typecheck: TypecheckScanResult;
  logs: DiagnosticLogEntry[];
}

export interface EnvSpec {
  key: string;
  scope: 'server' | 'client' | 'runtime';
  requiredFor: string;
  isSecret: boolean;
  defaultValueNote?: string;
}

export const TRACKED_ENV_SPECS: EnvSpec[] = [
  {
    key: 'GEMINI_API_KEY',
    scope: 'server',
    requiredFor: 'AI Workforce 24/7 Safari Chat (/api/agent/chat)',
    isSecret: true,
  },
  {
    key: 'ADMIN_PASSCODE',
    scope: 'server',
    requiredFor: 'Admin CRM/Dispatch Desk & Diagnostics Authentication',
    isSecret: true,
    defaultValueNote: 'Uses first-run claimed hash if unset',
  },
  {
    key: 'VITE_GOOGLE_MAPS_API_KEY',
    scope: 'client',
    requiredFor: 'Interactive Safari Hub & Route Explorer Maps',
    isSecret: true,
  },
  {
    key: 'VITE_GOOGLE_MAPS_MAP_ID',
    scope: 'client',
    requiredFor: 'Cloud Map Styling & Advanced Markers (optional)',
    isSecret: false,
    defaultValueNote: 'Defaults to DEMO_MAP_ID',
  },
  {
    key: 'VITE_BOOKING_WEBHOOK_URL',
    scope: 'client',
    requiredFor: 'Google Apps Script Auto Booking Sheet Webhook',
    isSecret: true,
  },
  {
    key: 'APP_URL',
    scope: 'runtime',
    requiredFor: 'Cloud Run / Preview Host Self-Reference URL',
    isSecret: false,
  },
  {
    key: 'PORT',
    scope: 'runtime',
    requiredFor: 'Express HTTP Listen Port',
    isSecret: false,
    defaultValueNote: 'Defaults to 3000',
  },
  {
    key: 'NODE_ENV',
    scope: 'runtime',
    requiredFor: 'Vite Dev Middleware vs Production Static Mode',
    isSecret: false,
    defaultValueNote: 'Defaults to development',
  },
  {
    key: 'DISABLE_HMR',
    scope: 'runtime',
    requiredFor: 'Disables HMR File Watching in AI Studio Container',
    isSecret: false,
  },
];

export const CRITICAL_NPM_MODULES: string[] = [
  'react',
  'react-dom',
  'vite',
  '@vitejs/plugin-react',
  '@tailwindcss/vite',
  '@vis.gl/react-google-maps',
  '@google/genai',
  'express',
  'dotenv',
  'tsx',
  'typescript',
  'lucide-react',
];

export const CRITICAL_PROJECT_ENTRIES: Array<{
  path: string;
  kind: 'project-file' | 'directory';
}> = [
  { path: 'package.json', kind: 'project-file' },
  { path: 'tsconfig.json', kind: 'project-file' },
  { path: 'vite.config.ts', kind: 'project-file' },
  { path: 'server.ts', kind: 'project-file' },
  { path: 'index.html', kind: 'project-file' },
  { path: 'src/main.tsx', kind: 'project-file' },
  { path: 'src/App.tsx', kind: 'project-file' },
  { path: 'node_modules', kind: 'directory' },
];

export function formatEnvPreview(
  rawValue: string | undefined,
  isSecret: boolean,
  defaultValueNote?: string
): { configured: boolean; preview: string } {
  const trimmed = typeof rawValue === 'string' ? rawValue.trim() : '';
  if (!trimmed) {
    return {
      configured: false,
      preview: defaultValueNote ? `Unset (${defaultValueNote})` : 'Unset',
    };
  }
  if (isSecret) {
    const prefix = trimmed.length >= 6 ? `${trimmed.slice(0, 4)}…` : '****';
    return {
      configured: true,
      preview: `Configured (${prefix}, ${trimmed.length} chars)`,
    };
  }
  const safeVal = trimmed.length > 48 ? `${trimmed.slice(0, 45)}…` : trimmed;
  return {
    configured: true,
    preview: safeVal,
  };
}

export function inspectEnvironmentStatus(
  env: Record<string, string | undefined> = process.env
): EnvVariableStatus[] {
  return TRACKED_ENV_SPECS.map((spec) => {
    const { configured, preview } = formatEnvPreview(
      env[spec.key],
      spec.isSecret,
      spec.defaultValueNote
    );
    return {
      key: spec.key,
      scope: spec.scope,
      requiredFor: spec.requiredFor,
      configured,
      preview,
      isSecret: spec.isSecret,
    };
  });
}

export function parseTypeScriptOutput(rawOutput: string): DiagnosticLogEntry[] {
  const lines = rawOutput
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.trim().length > 0);

  const entries: DiagnosticLogEntry[] = [];
  const tsDiagnosticRegex =
    /^(.+?)\((\d+),(\d+)\):\s+(error|warning)\s+(TS\d+):\s+(.+)$/;
  const altColonRegex =
    /^(.+?):(\d+):(\d+)\s+-\s+(error|warning)\s+(TS\d+):\s+(.+)$/;

  const now = new Date().toISOString();

  lines.forEach((line, index) => {
    const match = tsDiagnosticRegex.exec(line) ?? altColonRegex.exec(line);
    if (match) {
      const [, file, lineStr, colStr, level, code, message] = match;
      entries.push({
        id: `tsc-${index}-${code}`,
        timestamp: now,
        severity: level === 'warning' ? 'warning' : 'error',
        category: 'build',
        source: 'tsc',
        code,
        file: file.trim(),
        line: Number(lineStr),
        column: Number(colStr),
        message: message.trim(),
      });
    } else if (/error\s+TS\d+:/i.test(line) || /^error:/i.test(line)) {
      entries.push({
        id: `tsc-raw-${index}`,
        timestamp: now,
        severity: 'error',
        category: 'build',
        source: 'tsc',
        message: line.trim(),
      });
    }
  });

  return entries;
}

export function inspectModuleResolutions(
  projectRoot: string
): ModuleResolutionEntry[] {
  const requireFromRoot = createRequire(
    path.join(projectRoot, 'package.json')
  );
  const results: ModuleResolutionEntry[] = [];

  for (const modName of CRITICAL_NPM_MODULES) {
    try {
      const resolvedPath = requireFromRoot.resolve(modName);
      results.push({
        specifier: modName,
        kind: 'npm-package',
        resolved: true,
        resolvedPath,
        error: null,
      });
    } catch {
      const fallbackPkgPath = path.join(
        projectRoot,
        'node_modules',
        modName,
        'package.json'
      );
      if (fs.existsSync(fallbackPkgPath)) {
        results.push({
          specifier: modName,
          kind: 'npm-package',
          resolved: true,
          resolvedPath: fallbackPkgPath,
          error: null,
        });
      } else {
        results.push({
          specifier: modName,
          kind: 'npm-package',
          resolved: false,
          resolvedPath: null,
          error: `Cannot resolve module '${modName}' from node_modules`,
        });
      }
    }
  }

  for (const entry of CRITICAL_PROJECT_ENTRIES) {
    const absPath = path.resolve(projectRoot, entry.path);
    const exists = fs.existsSync(absPath);
    results.push({
      specifier: entry.path,
      kind: entry.kind,
      resolved: exists,
      resolvedPath: exists ? absPath : null,
      error: exists ? null : `Missing required ${entry.kind}: ${entry.path}`,
    });
  }

  return results;
}

export function evaluateStartupPreflight(params: {
  projectRoot: string;
  port: number;
  viteInitStatus: 'initializing' | 'ready' | 'failed' | 'production';
  viteInitError: string | null;
  moduleResolutions: ModuleResolutionEntry[];
  envStatus: EnvVariableStatus[];
  viteConfigContent?: string;
}): StartupPreflightCheck[] {
  const checks: StartupPreflightCheck[] = [];

  const nodeModulesEntry = params.moduleResolutions.find(
    (m) => m.specifier === 'node_modules'
  );
  checks.push({
    id: 'node-modules',
    label: 'Dependencies Directory (node_modules)',
    status: nodeModulesEntry?.resolved ? 'pass' : 'fail',
    detail: nodeModulesEntry?.resolved
      ? `Present at ${nodeModulesEntry.resolvedPath}`
      : 'node_modules missing — run npm install before starting dev server.',
  });

  const unresolvedModules = params.moduleResolutions.filter((m) => !m.resolved);
  checks.push({
    id: 'module-resolution',
    label: 'Core Runtime & Build Module Resolution',
    status: unresolvedModules.length === 0 ? 'pass' : 'fail',
    detail:
      unresolvedModules.length === 0
        ? `All ${params.moduleResolutions.length} core packages and entry files resolved.`
        : `Unresolved (${unresolvedModules.length}): ${unresolvedModules
            .map((m) => m.specifier)
            .join(', ')}`,
  });

  checks.push({
    id: 'vite-middleware',
    label: 'Vite Dev Middleware Initialization',
    status:
      params.viteInitStatus === 'ready' ||
      params.viteInitStatus === 'production'
        ? 'pass'
        : params.viteInitStatus === 'initializing'
          ? 'warn'
          : 'fail',
    detail:
      params.viteInitStatus === 'failed'
        ? params.viteInitError || 'Vite middleware failed to initialize.'
        : params.viteInitStatus === 'ready'
          ? 'Vite middleware active and serving SPA modules.'
          : params.viteInitStatus === 'production'
            ? 'Running in production static bundle mode.'
            : 'Vite middleware initialization in progress.',
  });

  checks.push({
    id: 'listen-port',
    label: 'Server Bind Port (3000)',
    status: params.port === 3000 ? 'pass' : 'warn',
    detail:
      params.port === 3000
        ? 'Listening on 0.0.0.0:3000 (expected container proxy port).'
        : `Server configured on port ${params.port}; container preview expects 3000.`,
  });

  let viteConfigText = params.viteConfigContent;
  if (viteConfigText === undefined) {
    const viteConfigPath = path.resolve(params.projectRoot, 'vite.config.ts');
    viteConfigText = fs.existsSync(viteConfigPath)
      ? fs.readFileSync(viteConfigPath, 'utf8')
      : '';
  }

  const hasAllowedHosts = /allowedHosts\s*:\s*true/.test(viteConfigText);
  checks.push({
    id: 'vite-allowed-hosts',
    label: 'Vite Preview Host Allowlist (allowedHosts)',
    status: hasAllowedHosts ? 'pass' : 'warn',
    detail: hasAllowedHosts
      ? 'allowedHosts: true configured for Cloud Run preview domains.'
      : 'allowedHosts: true not detected in vite.config.ts (may return 403 on proxy URLs).',
  });

  const mapsEnv = params.envStatus.find(
    (e) => e.key === 'VITE_GOOGLE_MAPS_API_KEY'
  );
  const geminiEnv = params.envStatus.find((e) => e.key === 'GEMINI_API_KEY');
  checks.push({
    id: 'api-keys',
    label: 'External Service API Keys (Gemini & Google Maps)',
    status: mapsEnv?.configured && geminiEnv?.configured ? 'pass' : 'warn',
    detail: `GEMINI_API_KEY: ${geminiEnv?.configured ? 'Configured' : 'Unset'} · VITE_GOOGLE_MAPS_API_KEY: ${mapsEnv?.configured ? 'Configured' : 'Unset'}`,
  });

  return checks;
}

export async function runTypeScriptDiagnosticScan(
  projectRoot: string
): Promise<TypecheckScanResult> {
  const started = Date.now();
  const tscBin = path.join(projectRoot, 'node_modules', '.bin', 'tsc');
  if (!fs.existsSync(tscBin)) {
    const missingMsg =
      'Local TypeScript binary (node_modules/.bin/tsc) not found. Install dependencies to run typecheck.';
    return {
      ran: false,
      passed: false,
      durationMs: Date.now() - started,
      errorCount: 1,
      errors: [
        {
          id: 'tsc-missing-bin',
          timestamp: new Date().toISOString(),
          severity: 'error',
          category: 'modules',
          source: 'tsc',
          message: missingMsg,
        },
      ],
      rawOutput: missingMsg,
    };
  }

  try {
    const { stdout, stderr } = await execFileAsync(
      tscBin,
      ['--noEmit', '--pretty', 'false'],
      {
        cwd: projectRoot,
        timeout: 15000,
        maxBuffer: 1024 * 1024,
      }
    );
    const combined = `${stdout ?? ''}\n${stderr ?? ''}`.trim();
    const errors = parseTypeScriptOutput(combined);
    return {
      ran: true,
      passed: errors.length === 0,
      durationMs: Date.now() - started,
      errorCount: errors.length,
      errors,
      rawOutput: combined || 'tsc --noEmit completed with 0 errors.',
    };
  } catch (err) {
    const e = err as {
      stdout?: string;
      stderr?: string;
      message?: string;
    };
    const combined = `${e.stdout ?? ''}\n${e.stderr ?? ''}`.trim() || e.message || 'tsc exited with errors.';
    const errors = parseTypeScriptOutput(combined);
    const effectiveErrors: DiagnosticLogEntry[] =
      errors.length > 0
        ? errors
        : [
            {
              id: 'tsc-exec-error',
              timestamp: new Date().toISOString(),
              severity: 'error',
              category: 'build',
              source: 'tsc',
              message: combined.slice(0, 600),
            },
          ];
    return {
      ran: true,
      passed: false,
      durationMs: Date.now() - started,
      errorCount: effectiveErrors.length,
      errors: effectiveErrors,
      rawOutput: combined,
    };
  }
}

export async function collectDevDiagnosticsSnapshot(params: {
  projectRoot: string;
  port: number;
  nodeEnv: string;
  startedAt: string;
  viteInitStatus: 'initializing' | 'ready' | 'failed' | 'production';
  viteInitError: string | null;
  serverLogs: DiagnosticLogEntry[];
  runTypecheck: boolean;
}): Promise<DevDiagnosticsSnapshot> {
  const envStatus = inspectEnvironmentStatus(process.env);
  const moduleResolutions = inspectModuleResolutions(params.projectRoot);
  const startupChecks = evaluateStartupPreflight({
    projectRoot: params.projectRoot,
    port: params.port,
    viteInitStatus: params.viteInitStatus,
    viteInitError: params.viteInitError,
    moduleResolutions,
    envStatus,
  });

  const typecheck: TypecheckScanResult = params.runTypecheck
    ? await runTypeScriptDiagnosticScan(params.projectRoot)
    : {
        ran: false,
        passed: true,
        durationMs: 0,
        errorCount: 0,
        errors: [],
        rawOutput: 'On-demand scan not triggered yet. Click "Run Build & Typecheck Scan" to execute tsc --noEmit.',
      };

  const generatedLogs: DiagnosticLogEntry[] = [...params.serverLogs];

  for (const check of startupChecks) {
    if (check.status !== 'pass') {
      generatedLogs.push({
        id: `preflight-${check.id}`,
        timestamp: new Date().toISOString(),
        severity: check.status === 'fail' ? 'error' : 'warning',
        category: check.id === 'api-keys' ? 'env' : 'server',
        source: 'preflight',
        message: `${check.label}: ${check.detail}`,
      });
    }
  }

  for (const mod of moduleResolutions) {
    if (!mod.resolved && mod.error) {
      generatedLogs.push({
        id: `mod-${mod.specifier}`,
        timestamp: new Date().toISOString(),
        severity: 'error',
        category: 'modules',
        source: 'module-resolver',
        message: mod.error,
      });
    }
  }

  for (const tsErr of typecheck.errors) {
    generatedLogs.push(tsErr);
  }

  return {
    generatedAt: new Date().toISOString(),
    server: {
      pid: process.pid,
      nodeVersion: process.version,
      port: params.port,
      nodeEnv: params.nodeEnv,
      uptimeSeconds: Math.round(process.uptime()),
      startedAt: params.startedAt,
      viteInitStatus: params.viteInitStatus,
      viteInitError: params.viteInitError,
    },
    envStatus,
    moduleResolutions,
    startupChecks,
    typecheck,
    logs: generatedLogs,
  };
}
