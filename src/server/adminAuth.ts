import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const DEFAULT_ADMIN_AUTH_STORE_PATH = path.resolve(
  process.cwd(),
  '.data',
  'admin-auth.json'
);

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const FALLBACK_SIGNING_SECRET = crypto.randomBytes(32);
const revokedTokenIds = new Set<string>();

export interface StoredAdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

export interface AdminAuthOptions {
  envPasscode?: string;
  sessionSecret?: string;
  storePath?: string;
}

export interface AdminAuthStatus {
  envConfigured: boolean;
  claimed: boolean;
  requiresSetup: boolean;
  authenticated: boolean;
}

function resolveSigningSecret(options?: AdminAuthOptions): Buffer {
  const configured =
    options?.sessionSecret !== undefined
      ? options.sessionSecret.trim()
      : process.env.ADMIN_SESSION_SECRET?.trim() ?? '';
  if (configured.length >= 16) {
    return crypto.createHash('sha256').update(configured).digest();
  }
  return FALLBACK_SIGNING_SECRET;
}

function resolveEnvPasscode(options?: AdminAuthOptions): string {
  const raw =
    options?.envPasscode !== undefined
      ? options.envPasscode
      : process.env.ADMIN_PASSCODE ?? '';
  return raw.trim();
}

function resolveStorePath(options?: AdminAuthOptions): string {
  return options?.storePath ?? DEFAULT_ADMIN_AUTH_STORE_PATH;
}

export function readStoredAdminCredential(
  storePath: string = DEFAULT_ADMIN_AUTH_STORE_PATH
): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(storePath)) return null;
    const raw = fs.readFileSync(storePath, 'utf8');
    if (!raw.trim()) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
    if (
      typeof parsed.salt === 'string' &&
      parsed.salt.length >= 16 &&
      typeof parsed.hash === 'string' &&
      parsed.hash.length >= 64
    ) {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt:
          typeof parsed.claimedAt === 'string'
            ? parsed.claimedAt
            : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function hashPasscodeWithSalt(passcode: string, saltHex: string): string {
  return crypto.scryptSync(passcode, saltHex, 64).toString('hex');
}

function safeEqualStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function extractBearerToken(authHeader?: string): string | null {
  if (typeof authHeader !== 'string') return null;
  const match = /^Bearer\s+([A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+)$/i.exec(
    authHeader.trim()
  );
  return match ? match[1] : null;
}

export function issueAdminToken(options?: AdminAuthOptions): {
  token: string;
  expiresAt: string;
} {
  const now = Date.now();
  const exp = now + TOKEN_TTL_MS;
  const payload = {
    jti: crypto.randomBytes(12).toString('hex'),
    role: 'admin',
    iat: now,
    exp,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  const sigB64 = crypto
    .createHmac('sha256', resolveSigningSecret(options))
    .update(payloadB64)
    .digest('base64url');
  return {
    token: `${payloadB64}.${sigB64}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifyAdminToken(
  authHeader?: string,
  options?: AdminAuthOptions
): boolean {
  const token = extractBearerToken(authHeader);
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', resolveSigningSecret(options))
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { jti?: string; role?: string; exp?: number };
    if (parsed.role !== 'admin') return false;
    if (typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) return false;
    if (typeof parsed.jti !== 'string' || revokedTokenIds.has(parsed.jti)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function revokeAdminToken(
  authHeader?: string,
  options?: AdminAuthOptions
): boolean {
  const token = extractBearerToken(authHeader);
  if (!token || !verifyAdminToken(authHeader, options)) return false;
  try {
    const [payloadB64] = token.split('.');
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { jti?: string };
    if (parsed.jti) {
      revokedTokenIds.add(parsed.jti);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function getAdminAuthStatus(
  authHeader?: string,
  options?: AdminAuthOptions
): AdminAuthStatus {
  const envConfigured = resolveEnvPasscode(options).length > 0;
  const claimed = readStoredAdminCredential(resolveStorePath(options)) !== null;
  const requiresSetup = !envConfigured && !claimed;
  const authenticated = verifyAdminToken(authHeader, options);
  return {
    envConfigured,
    claimed,
    requiresSetup,
    authenticated,
  };
}

export function claimInitialAdminPasscode(
  passcode: string,
  confirmPasscode: string,
  options?: AdminAuthOptions
): { ok: true } | { ok: false; status: number; error: string } {
  const envPasscode = resolveEnvPasscode(options);
  if (envPasscode.length > 0) {
    return {
      ok: false,
      status: 409,
      error: 'Admin passcode is already configured in server environment.',
    };
  }

  const storePath = resolveStorePath(options);
  if (readStoredAdminCredential(storePath) !== null) {
    return {
      ok: false,
      status: 409,
      error: 'Admin access has already been claimed on this server.',
    };
  }

  const cleanPasscode = typeof passcode === 'string' ? passcode.trim() : '';
  const cleanConfirm =
    typeof confirmPasscode === 'string' ? confirmPasscode.trim() : '';

  if (cleanPasscode.length < 8) {
    return {
      ok: false,
      status: 400,
      error: 'Choose an admin passcode with at least 8 characters.',
    };
  }

  if (cleanPasscode !== cleanConfirm) {
    return {
      ok: false,
      status: 400,
      error: 'Passcode and confirmation do not match.',
    };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = hashPasscodeWithSalt(cleanPasscode, salt);
  const record: StoredAdminCredential = {
    salt,
    hash,
    claimedAt: new Date().toISOString(),
  };

  fs.mkdirSync(path.dirname(storePath), { recursive: true });
  fs.writeFileSync(storePath, JSON.stringify(record, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
    flag: 'wx',
  });

  return { ok: true };
}

export function verifyAdminPasscode(
  candidate: string,
  options?: AdminAuthOptions
): boolean {
  const cleanCandidate = typeof candidate === 'string' ? candidate.trim() : '';
  if (!cleanCandidate) return false;

  const envPasscode = resolveEnvPasscode(options);
  if (envPasscode.length > 0) {
    return safeEqualStrings(cleanCandidate, envPasscode);
  }

  const stored = readStoredAdminCredential(resolveStorePath(options));
  if (!stored) return false;

  const candidateHash = hashPasscodeWithSalt(cleanCandidate, stored.salt);
  return safeEqualStrings(candidateHash, stored.hash);
}
