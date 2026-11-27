import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, KeyRound, Lock, ShieldCheck } from 'lucide-react';

export interface AdminStatusPayload {
  envConfigured: boolean;
  claimed: boolean;
  requiresSetup: boolean;
  authenticated: boolean;
}

interface AdminAuthGateProps {
  title: string;
  subtitle: string;
  onAuthenticated: (token: string) => void;
  compact?: boolean;
}

export function AdminAuthGate({
  title,
  subtitle,
  onAuthenticated,
  compact = false,
}: AdminAuthGateProps) {
  const [status, setStatus] = useState<AdminStatusPayload | null>(null);
  const [loadingStatus, setLoadingStatus] = useState<boolean>(true);
  const [passcode, setPasscode] = useState<string>('');
  const [confirmPasscode, setConfirmPasscode] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingStatus(true);
    fetch('/api/admin/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AdminStatusPayload | null) => {
        if (!active) return;
        setStatus(
          data ?? {
            envConfigured: false,
            claimed: false,
            requiresSetup: true,
            authenticated: false,
          }
        );
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg('Unable to check admin authentication status on server.');
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const isSetup = status?.requiresSetup === true;
      const endpoint = isSetup ? '/api/admin/claim' : '/api/admin/login';
      const body = isSetup
        ? { passcode, confirmPasscode }
        : { passcode };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const payload = (await res.json()) as {
        token?: string;
        error?: string;
      };

      if (!res.ok || !payload.token) {
        setErrorMsg(
          payload.error ||
            (isSetup
              ? 'Unable to set initial admin passcode.'
              : 'Invalid admin passcode.')
        );
        return;
      }

      setPasscode('');
      setConfirmPasscode('');
      onAuthenticated(payload.token);
    } catch {
      setErrorMsg('Network error reaching the admin authentication endpoint.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingStatus) {
    return (
      <div
        data-testid="admin-auth-loading"
        className="p-8 text-center text-sm text-slate-500"
      >
        Verifying operations desk security status...
      </div>
    );
  }

  const isSetup = status?.requiresSetup === true;

  return (
    <div
      data-testid="admin-auth-gate"
      className={`mx-auto w-full ${compact ? 'max-w-md py-6' : 'max-w-lg py-10'} px-4`}
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-5 text-[#0A1931]">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0A1931] text-[#D4AF37] flex items-center justify-center shrink-0">
            {isSetup ? (
              <KeyRound className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Lock className="w-5 h-5" aria-hidden="true" />
            )}
          </div>
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A6608]">
              {isSetup ? 'First-Run Admin Setup' : 'Protected Operations Area'}
            </p>
            <h3 className="font-display text-xl font-semibold text-[#0A1931]">
              {title}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">{subtitle}</p>
          </div>
        </div>

        {isSetup && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2">
            <ShieldCheck
              className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              No server passcode is configured yet. Create your initial admin
              passcode below (minimum 8 characters) to lock CRM records and
              diagnostics, or configure{' '}
              <code className="font-mono font-semibold">ADMIN_PASSCODE</code> in
              server secrets.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div>
            <label
              htmlFor="admin-passcode-input"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              {isSetup ? 'New Admin Passcode (min 8 chars)' : 'Admin Passcode'}
            </label>
            <input
              id="admin-passcode-input"
              data-testid="admin-passcode-input"
              type="password"
              autoComplete={isSetup ? 'new-password' : 'current-password'}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter admin passcode..."
              className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
            />
          </div>

          {isSetup && (
            <div>
              <label
                htmlFor="admin-confirm-passcode-input"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Confirm Admin Passcode
              </label>
              <input
                id="admin-confirm-passcode-input"
                data-testid="admin-confirm-passcode-input"
                type="password"
                autoComplete="new-password"
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
                placeholder="Re-enter admin passcode..."
                className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
              />
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              data-testid="admin-auth-error"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 flex items-start gap-2"
            >
              <AlertCircle
                className="w-4 h-4 text-rose-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            data-testid="admin-auth-submit"
            disabled={submitting}
            className="w-full h-10 px-4 rounded-lg bg-[#0A1931] hover:bg-[#13294B] disabled:opacity-60 text-sm font-semibold text-[#D4AF37] transition-colors cursor-pointer"
          >
            {submitting
              ? 'Verifying...'
              : isSetup
                ? 'Claim & Unlock Admin Desk'
                : 'Unlock Admin Access'}
          </button>
        </form>
      </div>
    </div>
  );
}
