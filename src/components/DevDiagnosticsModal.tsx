import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileCode2,
  FolderTree,
  KeyRound,
  LogOut,
  Play,
  RefreshCw,
  Search,
  Server,
  Terminal,
  X,
  XCircle,
} from 'lucide-react';
import type {
  DevDiagnosticsSnapshot,
  DiagnosticLogEntry,
  StartupPreflightCheck,
} from '../server/diagnostics';
import { AdminAuthGate } from './AdminAuthGate';

interface DevDiagnosticsModalProps {
  isOpen: boolean;
  adminToken: string | null;
  onAdminAuthenticated: (token: string) => void;
  onAdminLogout: () => void;
  onClose: () => void;
}

type DiagnosticTabId = 'all' | 'build' | 'env' | 'modules' | 'preflight';

const FILTER_TABS: Array<{ id: DiagnosticTabId; label: string }> = [
  { id: 'all', label: 'All Diagnostics' },
  { id: 'build', label: 'Build & Typecheck' },
  { id: 'env', label: 'Env & API Keys' },
  { id: 'modules', label: 'Module Paths' },
  { id: 'preflight', label: 'Startup Preflight' },
];

function StatusPill({
  variant,
  label,
}: {
  variant: 'pass' | 'warn' | 'fail';
  label: string;
}) {
  if (variant === 'pass') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
        {label}
      </span>
    );
  }
  if (variant === 'warn') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-800 whitespace-nowrap shrink-0">
        <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-800 whitespace-nowrap shrink-0">
      <XCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

export function DevDiagnosticsModal({
  isOpen,
  adminToken,
  onAdminAuthenticated,
  onAdminLogout,
  onClose,
}: DevDiagnosticsModalProps) {
  const [snapshot, setSnapshot] = useState<DevDiagnosticsSnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [scanningTypecheck, setScanningTypecheck] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DiagnosticTabId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const loadDiagnostics = useCallback(
    async (runTypecheck: boolean) => {
      if (!adminToken) return;
      if (runTypecheck) {
        setScanningTypecheck(true);
      } else {
        setLoading(true);
      }
      setFetchError(null);

      try {
        const endpoint = runTypecheck
          ? '/api/diagnostics?runTypecheck=1'
          : '/api/diagnostics';
        const response = await fetch(endpoint, {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (response.status === 401) {
          setSnapshot(null);
          onAdminLogout();
          return;
        }
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} while querying ${endpoint}`);
        }
        const data = (await response.json()) as DevDiagnosticsSnapshot;
        setSnapshot(data);
      } catch (err) {
        setFetchError(
          err instanceof Error
            ? err.message
            : 'Unable to reach /api/diagnostics on the local Express server.'
        );
      } finally {
        setLoading(false);
        setScanningTypecheck(false);
      }
    },
    [adminToken, onAdminLogout]
  );

  useEffect(() => {
    if (!isOpen || !adminToken) {
      if (!adminToken) setSnapshot(null);
      return;
    }
    void loadDiagnostics(false);
  }, [isOpen, adminToken, loadDiagnostics]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPreflight = useMemo<StartupPreflightCheck[]>(() => {
    if (!snapshot) return [];
    if (!normalizedQuery) return snapshot.startupChecks;
    return snapshot.startupChecks.filter(
      (c) =>
        c.label.toLowerCase().includes(normalizedQuery) ||
        c.detail.toLowerCase().includes(normalizedQuery) ||
        c.status.toLowerCase().includes(normalizedQuery)
    );
  }, [snapshot, normalizedQuery]);

  const filteredEnv = useMemo(() => {
    if (!snapshot) return [];
    if (!normalizedQuery) return snapshot.envStatus;
    return snapshot.envStatus.filter(
      (item) =>
        item.key.toLowerCase().includes(normalizedQuery) ||
        item.requiredFor.toLowerCase().includes(normalizedQuery) ||
        item.scope.toLowerCase().includes(normalizedQuery) ||
        item.preview.toLowerCase().includes(normalizedQuery)
    );
  }, [snapshot, normalizedQuery]);

  const filteredModules = useMemo(() => {
    if (!snapshot) return [];
    if (!normalizedQuery) return snapshot.moduleResolutions;
    return snapshot.moduleResolutions.filter(
      (mod) =>
        mod.specifier.toLowerCase().includes(normalizedQuery) ||
        (mod.resolvedPath ?? '').toLowerCase().includes(normalizedQuery) ||
        (mod.error ?? '').toLowerCase().includes(normalizedQuery)
    );
  }, [snapshot, normalizedQuery]);

  const filteredLogs = useMemo<DiagnosticLogEntry[]>(() => {
    if (!snapshot) return [];
    return snapshot.logs.filter((entry) => {
      if (activeTab === 'build' && entry.category !== 'build') return false;
      if (activeTab === 'env' && entry.category !== 'env') return false;
      if (activeTab === 'modules' && entry.category !== 'modules') return false;
      if (activeTab === 'preflight' && entry.category !== 'server') return false;
      if (!normalizedQuery) return true;
      return (
        entry.message.toLowerCase().includes(normalizedQuery) ||
        entry.source.toLowerCase().includes(normalizedQuery) ||
        (entry.file ?? '').toLowerCase().includes(normalizedQuery) ||
        (entry.code ?? '').toLowerCase().includes(normalizedQuery)
      );
    });
  }, [snapshot, activeTab, normalizedQuery]);

  if (!isOpen) return null;

  const failedChecksCount =
    snapshot?.startupChecks.filter((c) => c.status === 'fail').length ?? 0;
  const unresolvedCount =
    snapshot?.moduleResolutions.filter((m) => !m.resolved).length ?? 0;
  const totalIssuesCount =
    failedChecksCount + unresolvedCount + (snapshot?.typecheck.errorCount ?? 0);

  const handleCopyReport = async () => {
    if (!snapshot || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(JSON.stringify(snapshot, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard write failure in restricted contexts
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dev-diagnostics-title"
      data-testid="dev-diagnostics-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden text-[#0A1931]">
        {/* Header */}
        <div className="bg-[#0A1931] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shrink-0">
              <Terminal className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                Runtime & Build Diagnostics
              </p>
              <h2
                id="dev-diagnostics-title"
                className="font-display text-lg sm:text-xl font-bold text-white truncate"
              >
                Developer Diagnostic Log & Module Inspector
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {adminToken && (
              <>
                <button
                  type="button"
                  data-testid="diagnostics-run-typecheck"
                  disabled={scanningTypecheck}
                  onClick={() => void loadDiagnostics(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#e3c04f] disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-[#0A1931] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {scanningTypecheck
                    ? 'Running tsc --noEmit...'
                    : 'Run Build & Typecheck Scan'}
                </button>

                <button
                  type="button"
                  data-testid="diagnostics-refresh"
                  disabled={loading || scanningTypecheck}
                  onClick={() => void loadDiagnostics(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/15 disabled:opacity-60 px-3 py-1.5 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 shrink-0 ${loading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  Refresh
                </button>

                <button
                  type="button"
                  data-testid="diagnostics-copy"
                  disabled={!snapshot}
                  onClick={() => void handleCopyReport()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/15 disabled:opacity-50 px-3 py-1.5 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  {copied ? 'Copied JSON' : 'Copy Report'}
                </button>

                <button
                  type="button"
                  data-testid="diagnostics-admin-logout"
                  onClick={onAdminLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Lock
                </button>
              </>
            )}

            <button
              type="button"
              data-testid="diagnostics-close"
              aria-label="Close developer diagnostics"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {!adminToken ? (
          <div className="flex-1 overflow-y-auto bg-slate-50/60 p-4">
            <AdminAuthGate
              compact
              title="Developer Diagnostics Access"
              subtitle="Sign in with your server admin passcode to inspect build errors, masked environment status, and module paths."
              onAuthenticated={onAdminAuthenticated}
            />
          </div>
        ) : (
          <>
        {/* Filter Toolbar */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`diagnostics-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0A1931] text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              data-testid="diagnostics-search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter errors, keys, module paths..."
              aria-label="Filter diagnostics"
              className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            />
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-slate-50/40">
          {fetchError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900 flex items-start gap-3"
            >
              <XCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Diagnostics API Request Failed</p>
                <p className="text-xs text-rose-800 mt-0.5 font-mono">{fetchError}</p>
              </div>
            </div>
          )}

          {loading && !snapshot && (
            <div className="py-16 text-center text-sm text-slate-500">
              Inspecting Express server, environment variables, and module resolution paths...
            </div>
          )}

          {snapshot && (
            <>
              {/* Server Init Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-medium text-slate-500">
                      Vite Middleware Status
                    </span>
                    <StatusPill
                      variant={
                        snapshot.server.viteInitStatus === 'failed'
                          ? 'fail'
                          : snapshot.server.viteInitStatus === 'initializing'
                            ? 'warn'
                            : 'pass'
                      }
                      label={snapshot.server.viteInitStatus.toUpperCase()}
                    />
                  </div>
                  <p className="text-sm font-mono font-semibold text-[#0A1931] tabular-nums">
                    Port {snapshot.server.port} · {snapshot.server.nodeEnv}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
                    PID {snapshot.server.pid} · Node {snapshot.server.nodeVersion}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-medium text-slate-500">
                      API Keys & Env Vars
                    </span>
                    <KeyRound className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-mono font-semibold text-[#0A1931] tabular-nums">
                    {snapshot.envStatus.filter((e) => e.configured).length} /{' '}
                    {snapshot.envStatus.length} Configured
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Secrets masked at source
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-medium text-slate-500">
                      Module Resolution
                    </span>
                    <FolderTree className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-mono font-semibold text-[#0A1931] tabular-nums">
                    {snapshot.moduleResolutions.filter((m) => m.resolved).length} /{' '}
                    {snapshot.moduleResolutions.length} Resolved
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {unresolvedCount === 0
                      ? 'All entrypoints & packages intact'
                      : `${unresolvedCount} unresolved specifier(s)`}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-medium text-slate-500">
                      Build & Startup Issues
                    </span>
                    <StatusPill
                      variant={totalIssuesCount === 0 ? 'pass' : 'fail'}
                      label={
                        totalIssuesCount === 0
                          ? 'HEALTHY'
                          : `${totalIssuesCount} ISSUE${totalIssuesCount === 1 ? '' : 'S'}`
                      }
                    />
                  </div>
                  <p className="text-sm font-mono font-semibold text-[#0A1931] tabular-nums">
                    {snapshot.typecheck.ran
                      ? `${snapshot.typecheck.errorCount} TS errors (${snapshot.typecheck.durationMs}ms)`
                      : 'Scan ready on demand'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
                    Uptime {snapshot.server.uptimeSeconds}s
                  </p>
                </div>
              </div>

              {/* Startup Preflight Checks */}
              {(activeTab === 'all' || activeTab === 'preflight') && (
                <section
                  aria-label="Dev Server Startup Preflight"
                  className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Server className="w-4 h-4 text-[#0A1931]" aria-hidden="true" />
                      <h3 className="text-sm font-bold text-[#0A1931]">
                        Dev Server Startup Preflight Checks
                      </h3>
                    </div>
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      {filteredPreflight.length} checks
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {filteredPreflight.map((check) => (
                      <div
                        key={check.id}
                        data-testid={`preflight-${check.id}`}
                        className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0A1931]">
                            {check.label}
                          </p>
                          <p className="text-xs text-slate-600 font-mono break-all mt-0.5">
                            {check.detail}
                          </p>
                        </div>
                        <StatusPill
                          variant={check.status}
                          label={check.status.toUpperCase()}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Environment Variable & API Key Status */}
              {(activeTab === 'all' || activeTab === 'env') && (
                <section
                  aria-label="Environment Variable Status"
                  data-testid="diagnostics-env-table"
                  className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-[#0A1931]" aria-hidden="true" />
                      <h3 className="text-sm font-bold text-[#0A1931]">
                        Environment Variable & API Key Status
                      </h3>
                    </div>
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      {filteredEnv.length} variables
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-4 font-semibold">Variable</th>
                          <th className="py-2.5 px-4 font-semibold">Scope</th>
                          <th className="py-2.5 px-4 font-semibold">Status</th>
                          <th className="py-2.5 px-4 font-semibold">Masked Value / Default</th>
                          <th className="py-2.5 px-4 font-semibold">Used For</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredEnv.map((envVar) => (
                          <tr key={envVar.key} data-testid={`env-row-${envVar.key}`}>
                            <td className="py-2.5 px-4 font-mono font-semibold text-[#0A1931] whitespace-nowrap">
                              {envVar.key}
                            </td>
                            <td className="py-2.5 px-4">
                              <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-mono text-slate-700">
                                {envVar.scope}
                              </span>
                            </td>
                            <td className="py-2.5 px-4">
                              <StatusPill
                                variant={envVar.configured ? 'pass' : 'warn'}
                                label={envVar.configured ? 'Configured' : 'Unset'}
                              />
                            </td>
                            <td className="py-2.5 px-4 font-mono text-slate-700">
                              {envVar.preview}
                            </td>
                            <td className="py-2.5 px-4 text-slate-600">
                              {envVar.requiredFor}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Module Resolution Paths */}
              {(activeTab === 'all' || activeTab === 'modules') && (
                <section
                  aria-label="Module Resolution Paths"
                  data-testid="diagnostics-modules-table"
                  className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FolderTree className="w-4 h-4 text-[#0A1931]" aria-hidden="true" />
                      <h3 className="text-sm font-bold text-[#0A1931]">
                        Module Resolution & Entry File Paths
                      </h3>
                    </div>
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      {filteredModules.length} entries
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-4 font-semibold">Specifier</th>
                          <th className="py-2.5 px-4 font-semibold">Kind</th>
                          <th className="py-2.5 px-4 font-semibold">Status</th>
                          <th className="py-2.5 px-4 font-semibold">Resolved Disk Path</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredModules.map((mod) => (
                          <tr key={mod.specifier}>
                            <td className="py-2 px-4 font-mono font-semibold text-[#0A1931] whitespace-nowrap">
                              {mod.specifier}
                            </td>
                            <td className="py-2 px-4 font-mono text-slate-600 whitespace-nowrap">
                              {mod.kind}
                            </td>
                            <td className="py-2 px-4">
                              <StatusPill
                                variant={mod.resolved ? 'pass' : 'fail'}
                                label={mod.resolved ? 'Resolved' : 'Missing'}
                              />
                            </td>
                            <td className="py-2 px-4 font-mono text-slate-700 break-all">
                              {mod.resolvedPath ?? mod.error}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Build Errors & Diagnostic Event Log */}
              {(activeTab === 'all' || activeTab === 'build' || activeTab === 'preflight') && (
                <section
                  aria-label="Build Errors and Server Logs"
                  data-testid="diagnostics-logs-section"
                  className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileCode2 className="w-4 h-4 text-[#0A1931]" aria-hidden="true" />
                      <h3 className="text-sm font-bold text-[#0A1931]">
                        Build, TypeScript & Server Initialization Logs
                      </h3>
                    </div>
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      {filteredLogs.length} event(s)
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {filteredLogs.length === 0 ? (
                      <div className="px-4 py-6 text-xs text-slate-500 text-center">
                        No matching log entries in this filter view.
                      </div>
                    ) : (
                      filteredLogs.map((entry) => (
                        <div
                          key={entry.id}
                          className="px-4 py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <StatusPill
                                variant={
                                  entry.severity === 'error'
                                    ? 'fail'
                                    : entry.severity === 'warning'
                                      ? 'warn'
                                      : 'pass'
                                }
                                label={entry.severity.toUpperCase()}
                              />
                              <span className="font-mono text-[11px] font-semibold text-slate-700">
                                [{entry.source}]
                              </span>
                              {entry.code && (
                                <span className="font-mono text-[11px] rounded bg-rose-50 text-rose-800 px-1.5 py-0.5">
                                  {entry.code}
                                </span>
                              )}
                              {entry.file && (
                                <span className="font-mono text-[11px] text-slate-500">
                                  {entry.file}
                                  {entry.line ? `:${entry.line}` : ''}
                                  {entry.column ? `:${entry.column}` : ''}
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-mono text-slate-800 break-words">
                              {entry.message}
                            </p>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                            {new Date(entry.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="border-t border-slate-200 bg-slate-950 text-slate-200 p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[#D4AF37]">
                        tsc --noEmit Raw Output
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {snapshot.typecheck.ran
                          ? `Completed in ${snapshot.typecheck.durationMs}ms`
                          : 'Click "Run Build & Typecheck Scan" above'}
                      </span>
                    </div>
                    <pre
                      data-testid="diagnostics-tsc-output"
                      className="text-xs font-mono whitespace-pre-wrap break-words text-slate-200 max-h-48 overflow-y-auto"
                    >
                      {snapshot.typecheck.rawOutput}
                    </pre>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
          </>
        )}
      </div>
    </div>
  );
}
