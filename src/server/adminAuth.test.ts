import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  claimInitialAdminPasscode,
  getAdminAuthStatus,
  issueAdminToken,
  revokeAdminToken,
  verifyAdminPasscode,
  verifyAdminToken,
} from './adminAuth.ts';

test('adminAuth supports first-run claim, scrypt verification, bearer tokens, and revocation', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cradle-admin-auth-'));
  const storePath = path.join(tmpDir, 'admin-auth.json');
  const opts = {
    envPasscode: '',
    sessionSecret: 'test-session-secret-0123456789abcdef',
    storePath,
  };

  try {
    const initial = getAdminAuthStatus(undefined, opts);
    assert.equal(initial.requiresSetup, true);
    assert.equal(initial.claimed, false);
    assert.equal(initial.authenticated, false);

    // Rejects short or mismatched claim
    const shortRes = claimInitialAdminPasscode('short', 'short', opts);
    assert.equal(shortRes.ok, false);

    const mismatchRes = claimInitialAdminPasscode('SafariAdmin2026!', 'Different2026!', opts);
    assert.equal(mismatchRes.ok, false);

    // Claim succeeds once and locks out subsequent claims
    const claimOk = claimInitialAdminPasscode('SafariAdmin2026!', 'SafariAdmin2026!', opts);
    assert.equal(claimOk.ok, true);

    const secondClaim = claimInitialAdminPasscode('AnotherPass2026!', 'AnotherPass2026!', opts);
    assert.equal(secondClaim.ok, false);
    if (!secondClaim.ok) {
      assert.equal(secondClaim.status, 409);
    }

    assert.equal(verifyAdminPasscode('SafariAdmin2026!', opts), true);
    assert.equal(verifyAdminPasscode('WrongPasscode', opts), false);

    // Issue and verify token
    const { token } = issueAdminToken(opts);
    const bearer = `Bearer ${token}`;
    assert.equal(verifyAdminToken(bearer, opts), true);
    assert.equal(verifyAdminToken('Bearer invalid.token', opts), false);

    // Env passcode overrides claimed fallback
    const envOverrideOpts = { ...opts, envPasscode: 'EnvOverrideSecret99' };
    assert.equal(verifyAdminPasscode('SafariAdmin2026!', envOverrideOpts), false);
    assert.equal(verifyAdminPasscode('EnvOverrideSecret99', envOverrideOpts), true);

    // Revoke token
    assert.equal(revokeAdminToken(bearer, opts), true);
    assert.equal(verifyAdminToken(bearer, opts), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
