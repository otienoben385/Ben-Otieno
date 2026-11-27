import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  FileSpreadsheet,
  FolderOpen,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  UploadCloud,
  UserPlus,
  X,
} from 'lucide-react';
import { CONTACT_EMAIL, TOUR_PACKAGES } from '../data/tours';
import type { AgentWorkforceExecutionRecord } from '../server/safariAgentTypes';
import {
  GoogleWorkspaceApiError,
  appendRowsToSheetTab,
  buildCrmRecordsFromSheetRows,
  buildSalesLeadDigestEmail,
  createSafariCrmSpreadsheet,
  exportNewBookingLeadsToGoogleSheet,
  extractExistingLeadRefs,
  fetchSpreadsheetMetadata,
  filterNewBookingLeads,
  formatPackagesToSheetRows,
  formatRecordsToSheetRows,
  listUserSpreadsheets,
  mergeBookingLeadsWithHistory,
  overwriteSheetTabValues,
  readSheetTabValues,
  resolvePreferredLeadsTab,
  sanitizeSpreadsheetIdInput,
  sendSalesLeadDigestViaGmail,
  type DriveSpreadsheetFile,
  type ParsedSheetTable,
  type SpreadsheetMetadata,
} from '../utils/googleSheetsSync';
import type { BookingHistoryEntry } from '../utils/loyalty';
import type { CurrencyCode } from '../utils/travelLogic';
import {
  clearCachedAccessToken,
  getAccessToken,
  googleSignIn,
  initWorkspaceAuth,
  logoutWorkspaceAuth,
} from '../utils/googleWorkspaceAuth';

interface GoogleSheetsSyncPanelProps {
  records: AgentWorkforceExecutionRecord[];
  bookingHistory?: BookingHistoryEntry[];
  currency?: CurrencyCode;
  adminToken: string | null;
  onImportRecords: (records: AgentWorkforceExecutionRecord[]) => void;
  onRequestUnlockAdmin?: () => void;
}

type PendingMutationAction =
  | {
      kind: 'create-sheet';
      spreadsheetTitle: string;
    }
  | {
      kind: 'export-new-leads';
      spreadsheetId: string;
      spreadsheetTitle: string;
      spreadsheetUrl?: string;
      tabTitle: string;
      newLeads: AgentWorkforceExecutionRecord[];
      skippedDuplicateCount: number;
    }
  | {
      kind: 'send-sales-gmail';
      toEmail: string;
      subject: string;
      body: string;
      leadCount: number;
    }
  | {
      kind: 'append-rows' | 'overwrite-tab';
      dataset: 'crm' | 'packages';
      spreadsheetId: string;
      spreadsheetTitle: string;
      tabTitle: string;
      rows: string[][];
    };

export function GoogleSheetsSyncPanel({
  records,
  bookingHistory = [],
  currency = 'USD',
  adminToken,
  onImportRecords,
  onRequestUnlockAdmin,
}: GoogleSheetsSyncPanelProps) {
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  const [driveFiles, setDriveFiles] = useState<DriveSpreadsheetFile[]>([]);
  const [driveSearch, setDriveSearch] = useState<string>('');
  const [manualUrlOrId, setManualUrlOrId] = useState<string>('');
  const [isLoadingFiles, setIsLoadingFiles] = useState<boolean>(false);

  const [selectedMetadata, setSelectedMetadata] =
    useState<SpreadsheetMetadata | null>(null);
  const [selectedTabTitle, setSelectedTabTitle] = useState<string>('');
  const [sheetPreview, setSheetPreview] = useState<ParsedSheetTable | null>(
    null
  );
  const [isLoadingSheet, setIsLoadingSheet] = useState<boolean>(false);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [pendingMutation, setPendingMutation] =
    useState<PendingMutationAction | null>(null);
  const [notifySalesAfterExport, setNotifySalesAfterExport] =
    useState<boolean>(false);
  const [salesNotifyEmail, setSalesNotifyEmail] =
    useState<string>(CONTACT_EMAIL);
  const [datasetChoice, setDatasetChoice] = useState<'packages' | 'crm'>(() =>
    records.length > 0 || bookingHistory.length > 0 ? 'crm' : 'packages'
  );
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (authedUser) => {
        setUser(authedUser);
        setNeedsAuth(false);
      },
      (signedInUserWithoutToken) => {
        setUser(signedInUserWithoutToken);
        setNeedsAuth(true);
      }
    );
    return unsubscribe;
  }, []);

  const handleApiError = (err: unknown, fallbackMessage: string) => {
    if (err instanceof GoogleWorkspaceApiError && err.status === 401) {
      clearCachedAccessToken();
      setNeedsAuth(true);
      setFeedback({
        type: 'error',
        text: 'Your Google session expired. Sign in with Google again to continue.',
      });
      return;
    }
    setFeedback({
      type: 'error',
      text: err instanceof Error ? err.message : fallbackMessage,
    });
  };

  const loadSpreadsheetsFromDrive = async (
    tokenOverride?: string,
    searchOverride?: string
  ) => {
    const token = tokenOverride ?? (await getAccessToken());
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingFiles(true);
    setFeedback(null);
    try {
      const files = await listUserSpreadsheets(
        token,
        searchOverride ?? driveSearch
      );
      setDriveFiles(files);
    } catch (err) {
      handleApiError(err, 'Unable to load Google Sheets from Google Drive.');
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoggingIn(true);
    setFeedback(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setNeedsAuth(false);
      await loadSpreadsheetsFromDrive(result.accessToken, driveSearch);
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Google Sign-In was cancelled or failed.',
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await logoutWorkspaceAuth();
    setUser(null);
    setNeedsAuth(true);
    setDriveFiles([]);
    setSelectedMetadata(null);
    setSelectedTabTitle('');
    setSheetPreview(null);
    setFeedback(null);
  };

  const openSpreadsheetById = async (
    spreadsheetId: string,
    preferredTabTitle?: string
  ) => {
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingSheet(true);
    setFeedback(null);
    try {
      const metadata = await fetchSpreadsheetMetadata(token, spreadsheetId);
      setSelectedMetadata(metadata);
      const nextTab =
        (preferredTabTitle &&
          metadata.sheets.find((s) => s.title === preferredTabTitle)?.title) ||
        resolvePreferredLeadsTab(metadata.sheets);
      setSelectedTabTitle(nextTab);
      if (nextTab) {
        const preview = await readSheetTabValues(
          token,
          metadata.spreadsheetId,
          nextTab
        );
        setSheetPreview(preview);
      } else {
        setSheetPreview({ headers: [], rows: [], totalRows: 0 });
      }
    } catch (err) {
      handleApiError(err, 'Failed to read spreadsheet metadata and rows.');
    } finally {
      setIsLoadingSheet(false);
    }
  };

  const handleTabChange = async (nextTabTitle: string) => {
    setSelectedTabTitle(nextTabTitle);
    if (!selectedMetadata || !nextTabTitle) return;
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingSheet(true);
    setFeedback(null);
    try {
      const preview = await readSheetTabValues(
        token,
        selectedMetadata.spreadsheetId,
        nextTabTitle
      );
      setSheetPreview(preview);
    } catch (err) {
      handleApiError(err, `Failed to load tab "${nextTabTitle}".`);
    } finally {
      setIsLoadingSheet(false);
    }
  };

  const handleDriveSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    void loadSpreadsheetsFromDrive(undefined, driveSearch);
  };

  const handleOpenManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    const extracted = sanitizeSpreadsheetIdInput(manualUrlOrId);
    if (!extracted) {
      setFeedback({
        type: 'error',
        text: 'Enter a valid Google Sheets URL or spreadsheet ID.',
      });
      return;
    }
    void openSpreadsheetById(extracted);
  };

  const combinedLeads = useMemo(
    () => mergeBookingLeadsWithHistory(records, bookingHistory, currency),
    [records, bookingHistory, currency]
  );

  const existingRefsInPreview = useMemo(
    () => extractExistingLeadRefs(sheetPreview),
    [sheetPreview]
  );

  const pendingNewLeads = useMemo(
    () => filterNewBookingLeads(combinedLeads, existingRefsInPreview),
    [combinedLeads, existingRefsInPreview]
  );

  const alreadyExportedLeadCount = Math.max(
    0,
    combinedLeads.length - pendingNewLeads.length
  );

  const rowsForChosenDataset = useMemo(() => {
    if (datasetChoice === 'crm') {
      return formatRecordsToSheetRows(
        combinedLeads.length > 0 ? combinedLeads : records,
        true
      );
    }
    return formatPackagesToSheetRows(TOUR_PACKAGES, true);
  }, [datasetChoice, combinedLeads, records]);

  const dataRowsWithoutHeader = useMemo(
    () => rowsForChosenDataset.slice(1),
    [rowsForChosenDataset]
  );

  const requestExportNewLeads = () => {
    if (!selectedMetadata || !selectedTabTitle) return;
    if (combinedLeads.length === 0) {
      setFeedback({
        type: 'error',
        text: 'No booking leads are available yet. Submit a safari booking or log a lead in the CRM Desk first.',
      });
      return;
    }
    if (pendingNewLeads.length === 0) {
      setFeedback({
        type: 'success',
        text: `All ${combinedLeads.length} booking lead(s) are already synced in "${selectedTabTitle}".`,
      });
      return;
    }
    setNotifySalesAfterExport(false);
    setPendingMutation({
      kind: 'export-new-leads',
      spreadsheetId: selectedMetadata.spreadsheetId,
      spreadsheetTitle: selectedMetadata.title,
      spreadsheetUrl: selectedMetadata.spreadsheetUrl,
      tabTitle: selectedTabTitle,
      newLeads: pendingNewLeads,
      skippedDuplicateCount: alreadyExportedLeadCount,
    });
  };

  const requestSendSalesDigest = () => {
    const digestLeads =
      pendingNewLeads.length > 0 ? pendingNewLeads : combinedLeads;
    if (digestLeads.length === 0) {
      setFeedback({
        type: 'error',
        text: 'No booking leads are staged to email to the sales team.',
      });
      return;
    }
    const draft = buildSalesLeadDigestEmail({
      leads: digestLeads,
      spreadsheetTitle: selectedMetadata?.title,
      spreadsheetUrl: selectedMetadata?.spreadsheetUrl,
    });
    setPendingMutation({
      kind: 'send-sales-gmail',
      toEmail: salesNotifyEmail || CONTACT_EMAIL,
      subject: draft.subject,
      body: draft.body,
      leadCount: digestLeads.length,
    });
  };

  const requestSyncMutation = (mode: 'append-rows' | 'overwrite-tab') => {
    if (!selectedMetadata || !selectedTabTitle) return;
    if (datasetChoice === 'crm' && combinedLeads.length === 0 && records.length === 0) {
      setFeedback({
        type: 'error',
        text: 'No CRM or Dispatch rows are currently loaded to sync. Switch to Safari Packages or log a lead first.',
      });
      return;
    }
    const rows =
      mode === 'append-rows'
        ? sheetPreview && sheetPreview.headers.length > 0
          ? dataRowsWithoutHeader
          : rowsForChosenDataset
        : rowsForChosenDataset;

    setPendingMutation({
      kind: mode,
      dataset: datasetChoice,
      spreadsheetId: selectedMetadata.spreadsheetId,
      spreadsheetTitle: selectedMetadata.title,
      tabTitle: selectedTabTitle,
      rows,
    });
  };

  const handleConfirmMutation = async () => {
    if (!pendingMutation) return;
    const token = await getAccessToken();
    if (!token) {
      setPendingMutation(null);
      setNeedsAuth(true);
      return;
    }

    setIsMutating(true);
    setFeedback(null);
    try {
      if (pendingMutation.kind === 'create-sheet') {
        const created = await createSafariCrmSpreadsheet(
          token,
          pendingMutation.spreadsheetTitle
        );
        setPendingMutation(null);
        setSelectedMetadata(created);
        const firstTab = resolvePreferredLeadsTab(created.sheets);
        setSelectedTabTitle(firstTab);
        if (firstTab) {
          const preview = await readSheetTabValues(
            token,
            created.spreadsheetId,
            firstTab
          );
          setSheetPreview(preview);
        }
        await loadSpreadsheetsFromDrive(token);
        setFeedback({
          type: 'success',
          text: `Created "${created.title}" in your Google Drive with Leads and Safari Packages tabs.`,
        });
        return;
      }

      if (pendingMutation.kind === 'export-new-leads') {
        const exportResult = await exportNewBookingLeadsToGoogleSheet({
          accessToken: token,
          spreadsheetId: pendingMutation.spreadsheetId,
          tabTitle: pendingMutation.tabTitle,
          records: combinedLeads,
        });
        const refreshed = await readSheetTabValues(
          token,
          pendingMutation.spreadsheetId,
          exportResult.tabTitle
        );
        setSheetPreview(refreshed);

        let gmailNote = '';
        if (notifySalesAfterExport && exportResult.exportedCount > 0) {
          const exportedRecords = pendingMutation.newLeads.filter((r) =>
            exportResult.exportedRefs.includes(r.crmRecord?.ref ?? r.id)
          );
          const digest = buildSalesLeadDigestEmail({
            leads:
              exportedRecords.length > 0
                ? exportedRecords
                : pendingMutation.newLeads,
            spreadsheetTitle: pendingMutation.spreadsheetTitle,
            spreadsheetUrl: pendingMutation.spreadsheetUrl,
          });
          await sendSalesLeadDigestViaGmail({
            accessToken: token,
            toEmail: salesNotifyEmail || CONTACT_EMAIL,
            subject: digest.subject,
            body: digest.body,
          });
          gmailNote = ` Sales alert emailed to ${salesNotifyEmail || CONTACT_EMAIL}.`;
        }

        setPendingMutation(null);
        setFeedback({
          type: 'success',
          text:
            exportResult.exportedCount === 0
              ? `No new booking leads to append — ${exportResult.skippedDuplicateCount} lead(s) already exist in "${exportResult.tabTitle}".`
              : `Exported ${exportResult.exportedCount} new booking lead(s) to "${exportResult.tabTitle}"${
                  exportResult.skippedDuplicateCount > 0
                    ? ` (${exportResult.skippedDuplicateCount} duplicate(s) skipped)`
                    : ''
                }.${gmailNote}`,
        });
        return;
      }

      if (pendingMutation.kind === 'send-sales-gmail') {
        await sendSalesLeadDigestViaGmail({
          accessToken: token,
          toEmail: pendingMutation.toEmail,
          subject: pendingMutation.subject,
          body: pendingMutation.body,
        });
        setPendingMutation(null);
        setFeedback({
          type: 'success',
          text: `Sent Gmail digest of ${pendingMutation.leadCount} booking lead(s) to ${pendingMutation.toEmail}.`,
        });
        return;
      }

      if (pendingMutation.kind === 'append-rows') {
        const result = await appendRowsToSheetTab(
          token,
          pendingMutation.spreadsheetId,
          pendingMutation.tabTitle,
          pendingMutation.rows
        );
        const refreshed = await readSheetTabValues(
          token,
          pendingMutation.spreadsheetId,
          pendingMutation.tabTitle
        );
        setSheetPreview(refreshed);
        setFeedback({
          type: 'success',
          text: `Appended ${result.updatedRows} row(s) to "${pendingMutation.tabTitle}" in "${pendingMutation.spreadsheetTitle}".`,
        });
      } else {
        const result = await overwriteSheetTabValues(
          token,
          pendingMutation.spreadsheetId,
          pendingMutation.tabTitle,
          pendingMutation.rows
        );
        const refreshed = await readSheetTabValues(
          token,
          pendingMutation.spreadsheetId,
          pendingMutation.tabTitle
        );
        setSheetPreview(refreshed);
        setFeedback({
          type: 'success',
          text: `Updated "${pendingMutation.tabTitle}" in "${pendingMutation.spreadsheetTitle}" (${result.updatedRows} rows written).`,
        });
      }
      setPendingMutation(null);
    } catch (err) {
      setPendingMutation(null);
      handleApiError(err, 'Unable to complete Google Workspace update.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleImportPreviewToCrm = () => {
    if (!sheetPreview || sheetPreview.rows.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Load a sheet tab with at least one data row before importing.',
      });
      return;
    }
    if (!adminToken) {
      onRequestUnlockAdmin?.();
      return;
    }
    const imported = buildCrmRecordsFromSheetRows(
      sheetPreview.headers,
      sheetPreview.rows
    );
    if (imported.length === 0) {
      setFeedback({
        type: 'error',
        text: 'No valid guest or package rows were recognized in this tab.',
      });
      return;
    }
    onImportRecords(imported);
    setFeedback({
      type: 'success',
      text: `Imported ${imported.length} lead row(s) from "${selectedTabTitle}" into your CRM & Dispatch Desk.`,
    });
  };

  return (
    <div
      data-testid="google-sheets-sync-panel"
      className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#FAF8F5]/70 text-[#0A1931]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A6608]">
            <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
            <span>Google Sheets &amp; Drive Sync</span>
          </div>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#0A1931]">
            Connect Your Google Sheets for Safari CRM &amp; Rate Cards
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Browse spreadsheets from Google Drive, preview live tabs, sync
            Cradle &amp; Trails package rates or CRM leads, and import sheet rows
            directly into your operations desk.
          </p>
        </div>

        {!needsAuth && user && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="text-right">
              <div className="text-xs font-semibold text-[#0A1931]">
                {user.displayName || 'Google Workspace User'}
              </div>
              <div className="text-[11px] text-slate-500">{user.email}</div>
            </div>
            <button
              type="button"
              data-testid="google-sheets-signout-btn"
              onClick={() => void handleGoogleSignOut()}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          data-testid="google-sheets-feedback"
          className={`rounded-xl border px-4 py-3 text-xs sm:text-sm flex items-start justify-between gap-3 ${
            feedback.type === 'error'
              ? 'bg-amber-50 border-amber-300 text-amber-950'
              : 'bg-emerald-50 border-emerald-300 text-emerald-950'
          }`}
        >
          <div className="flex items-start gap-2">
            {feedback.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="text-current/70 hover:text-current cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div
        data-testid="staged-leads-summary"
        className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
      >
        <div className="flex items-center gap-2 text-[#0A1931]">
          <UserPlus className="w-4 h-4 text-[#8A6608] shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">{combinedLeads.length}</strong> booking lead
            {combinedLeads.length === 1 ? '' : 's'} staged for sales team export
            {selectedMetadata && sheetPreview
              ? ` (${pendingNewLeads.length} new, ${alreadyExportedLeadCount} already in "${selectedTabTitle}")`
              : ''}
          </span>
        </div>
        {!needsAuth && selectedMetadata && (
          <button
            type="button"
            data-testid="export-new-leads-top-btn"
            disabled={isMutating || !selectedTabTitle || combinedLeads.length === 0}
            onClick={requestExportNewLeads}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export New Booking Leads ({pendingNewLeads.length})</span>
          </button>
        )}
      </div>

      {needsAuth ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 border border-[#D4AF37]/50 text-[#8A6608] flex items-center justify-center mx-auto">
            <FileSpreadsheet className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h4 className="font-display text-lg font-semibold text-[#0A1931]">
              Sign in with Google to Access Your Spreadsheets
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Grant permission to browse your Google Drive spreadsheets, export
              new booking leads without duplicates, and email lead digests to
              your sales team.
            </p>
          </div>

          <div className="pt-1 flex justify-center">
            <button
              type="button"
              data-testid="google-sheets-signin-btn"
              disabled={isLoggingIn}
              onClick={() => void handleGoogleSignIn()}
              className="gsi-material-button inline-flex items-center justify-center gap-3 h-11 px-5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 hover:border-slate-400 shadow-xs text-sm font-medium text-[#1f1f1f] transition-colors cursor-pointer disabled:opacity-60"
            >
              <span className="gsi-material-button-icon w-5 h-5 shrink-0">
                <svg
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                  className="block w-full h-full"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
              </span>
              <span className="gsi-material-button-contents">
                {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Drive Browser & Create Sheet Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[#0A1931] flex items-center gap-1.5">
                  <FolderOpen className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />
                  <span>Your Google Drive Spreadsheets</span>
                </h4>
                <button
                  type="button"
                  data-testid="google-drive-refresh-btn"
                  disabled={isLoadingFiles}
                  onClick={() => void loadSpreadsheetsFromDrive()}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-[#0A1931] cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isLoadingFiles ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Refresh</span>
                </button>
              </div>

              <form onSubmit={handleDriveSearchSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <Search
                    className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    aria-label="Search spreadsheets in Google Drive"
                    placeholder="Search spreadsheets by name..."
                    value={driveSearch}
                    onChange={(e) => setDriveSearch(e.target.value)}
                    className="w-full h-9 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoadingFiles}
                  className="h-9 px-3.5 rounded-lg bg-[#0A1931] hover:bg-[#13294B] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Find
                </button>
              </form>

              {driveFiles.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">
                  {isLoadingFiles
                    ? 'Loading spreadsheets from Google Drive...'
                    : 'No matching spreadsheets found. Create a new Safari CRM sheet or paste a sheet URL.'}
                </p>
              ) : (
                <ul className="max-h-48 overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-lg">
                  {driveFiles.map((file) => {
                    const isActive =
                      selectedMetadata?.spreadsheetId === file.id;
                    return (
                      <li
                        key={file.id}
                        className={`flex items-center justify-between gap-2 px-3 py-2 text-xs ${
                          isActive ? 'bg-amber-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => void openSpreadsheetById(file.id)}
                          className="text-left min-w-0 flex-1 font-medium text-[#0A1931] hover:text-[#8A6608] truncate cursor-pointer"
                        >
                          {file.name}
                        </button>
                        {file.modifiedTime && (
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                            {file.modifiedTime.slice(0, 10)}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 space-y-4 flex flex-col justify-between">
              <div className="space-y-2.5">
                <h4 className="text-sm font-semibold text-[#0A1931]">
                  Open by URL or Create CRM Sheet
                </h4>
                <form onSubmit={handleOpenManualSubmit} className="space-y-2">
                  <input
                    type="text"
                    aria-label="Paste Google Sheets URL or Spreadsheet ID"
                    placeholder="Paste https://docs.google.com/spreadsheets/d/..."
                    value={manualUrlOrId}
                    onChange={(e) => setManualUrlOrId(e.target.value)}
                    className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
                  />
                  <button
                    type="submit"
                    disabled={isLoadingSheet || !manualUrlOrId.trim()}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0A1931] cursor-pointer disabled:opacity-50"
                  >
                    Open Spreadsheet
                  </button>
                </form>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2">
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Provision a ready-to-use Cradle &amp; Trails spreadsheet with
                  Leads and Safari Packages tabs in one click.
                </p>
                <button
                  type="button"
                  data-testid="google-sheets-create-btn"
                  disabled={isMutating}
                  onClick={() =>
                    setPendingMutation({
                      kind: 'create-sheet',
                      spreadsheetTitle:
                        'Cradle & Trails Tours — Safari CRM & Rates',
                    })
                  }
                  className="w-full inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Create New Safari CRM Sheet</span>
                </button>
              </div>
            </div>
          </div>

          {/* Active Spreadsheet & Tab Controls + Preview */}
          {selectedMetadata && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-[#0A1931] truncate">
                      {selectedMetadata.title}
                    </h4>
                    {selectedMetadata.spreadsheetUrl && (
                      <a
                        href={selectedMetadata.spreadsheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A6608] hover:underline shrink-0"
                      >
                        <span>Open in Sheets</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  <p className="text-[11px] font-mono text-slate-500 truncate">
                    ID: {selectedMetadata.spreadsheetId}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="text-xs font-medium text-slate-600">
                    Tab:
                    <select
                      aria-label="Select spreadsheet tab"
                      value={selectedTabTitle}
                      onChange={(e) => void handleTabChange(e.target.value)}
                      className="ml-2 h-8 px-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
                    >
                      {selectedMetadata.sheets.map((tab) => (
                        <option key={tab.sheetId} value={tab.title}>
                          {tab.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    disabled={isLoadingSheet}
                    onClick={() => void handleTabChange(selectedTabTitle)}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-[#0A1931] cursor-pointer"
                  >
                    Reload Tab
                  </button>
                </div>
              </div>

              {/* Dedicated Export New Booking Leads Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-amber-50/70 border border-[#D4AF37]/40 rounded-xl p-3.5">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#0A1931]">
                    Sales Team Lead Export ({selectedTabTitle || 'Leads Tab'})
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Deduplicates by booking Ref before appending new guest inquiries and bookings.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="export-new-leads-btn"
                    disabled={isMutating || !selectedTabTitle || combinedLeads.length === 0}
                    onClick={requestExportNewLeads}
                    className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export New Leads ({pendingNewLeads.length})</span>
                  </button>
                  <button
                    type="button"
                    data-testid="email-sales-digest-btn"
                    disabled={isMutating || combinedLeads.length === 0}
                    onClick={requestSendSalesDigest}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[#0A1931] text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
                    <span>Email Sales Digest</span>
                  </button>
                </div>
              </div>

              {/* Sync & Import Action Bar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-[#FAF8F5] border border-slate-200 rounded-xl p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#0A1931]">
                    Dataset to Write:
                  </span>
                  <select
                    aria-label="Select dataset to sync to Google Sheets"
                    value={datasetChoice}
                    onChange={(e) =>
                      setDatasetChoice(
                        e.target.value === 'crm' ? 'crm' : 'packages'
                      )
                    }
                    className="h-8 px-2.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-[#0A1931]"
                  >
                    <option value="packages">
                      Safari Packages &amp; Rates ({TOUR_PACKAGES.length} rows)
                    </option>
                    <option value="crm">
                      Booking &amp; CRM Leads ({combinedLeads.length} rows)
                    </option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="google-sheets-append-btn"
                    disabled={isMutating || !selectedTabTitle}
                    onClick={() => requestSyncMutation('append-rows')}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0A1931] hover:bg-[#13294B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <UploadCloud className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span>Append Rows</span>
                  </button>

                  <button
                    type="button"
                    data-testid="google-sheets-overwrite-btn"
                    disabled={isMutating || !selectedTabTitle}
                    onClick={() => requestSyncMutation('overwrite-tab')}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-amber-400 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <span>Replace Tab Data</span>
                  </button>

                  <button
                    type="button"
                    data-testid="google-sheets-import-btn"
                    disabled={
                      !sheetPreview || sheetPreview.rows.length === 0
                    }
                    onClick={handleImportPreviewToCrm}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[#0A1931] text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <span>
                      {adminToken
                        ? 'Import Tab to CRM Desk'
                        : 'Unlock CRM to Import'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Sheet Values Table Preview */}
              {isLoadingSheet ? (
                <p className="text-xs text-slate-500 py-4">
                  Loading cells from "{selectedTabTitle}"...
                </p>
              ) : !sheetPreview ||
                (sheetPreview.headers.length === 0 &&
                  sheetPreview.rows.length === 0) ? (
                <p className="text-xs text-slate-500 py-4">
                  This tab is currently empty. Use "Append Rows" or "Replace Tab
                  Data" above to populate it.
                </p>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-64">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-100 sticky top-0 text-[#0A1931]">
                      <tr>
                        {sheetPreview.headers.map((header, idx) => (
                          <th
                            key={`${header}-${idx}`}
                            className="px-3 py-2 font-semibold border-b border-slate-200 whitespace-nowrap"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {sheetPreview.rows.slice(0, 50).map((row, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-slate-50">
                          {row.map((cell, cellIdx) => (
                            <td
                              key={cellIdx}
                              className="px-3 py-2 text-slate-700 whitespace-nowrap max-w-[220px] truncate"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Explicit Confirmation Modal for Mutating Google Drive / Sheets / Gmail Operations */}
      {pendingMutation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1931]/70 backdrop-blur-xs"
          onClick={() => !isMutating && setPendingMutation(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheets-confirm-title"
            data-testid="google-sheets-confirm-dialog"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
                {pendingMutation.kind === 'send-sales-gmail' ? (
                  <Mail className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                )}
              </div>
              <div className="space-y-1.5 flex-1">
                <h4
                  id="sheets-confirm-title"
                  className="font-display text-lg font-semibold text-[#0A1931]"
                >
                  {pendingMutation.kind === 'create-sheet'
                    ? 'Create Google Spreadsheet?'
                    : pendingMutation.kind === 'export-new-leads'
                      ? `Export ${pendingMutation.newLeads.length} new booking lead(s)?`
                      : pendingMutation.kind === 'send-sales-gmail'
                        ? 'Send Sales Team Lead Digest?'
                        : pendingMutation.kind === 'overwrite-tab'
                          ? `Replace all data in "${pendingMutation.tabTitle}"?`
                          : `Append rows to "${pendingMutation.tabTitle}"?`}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {pendingMutation.kind === 'create-sheet'
                    ? `This will create a new Google Sheet named "${pendingMutation.spreadsheetTitle}" in your Google Drive with Leads and Safari Packages tabs.`
                    : pendingMutation.kind === 'export-new-leads'
                      ? `This will append ${pendingMutation.newLeads.length} unexported booking lead(s) to "${pendingMutation.tabTitle}" in "${pendingMutation.spreadsheetTitle}"${
                          pendingMutation.skippedDuplicateCount > 0
                            ? ` and skip ${pendingMutation.skippedDuplicateCount} already in the sheet`
                            : ''
                        }.`
                      : pendingMutation.kind === 'send-sales-gmail'
                        ? `This will send a Gmail summary covering ${pendingMutation.leadCount} booking lead(s) to the sales team email below.`
                        : pendingMutation.kind === 'overwrite-tab'
                          ? `This will clear existing cells in tab "${pendingMutation.tabTitle}" of "${pendingMutation.spreadsheetTitle}" and write ${pendingMutation.rows.length} row(s).`
                          : `This will append ${pendingMutation.rows.length} row(s) of ${
                              pendingMutation.dataset === 'crm'
                                ? 'CRM & Dispatch records'
                                : 'Safari Package rates'
                            } to tab "${pendingMutation.tabTitle}" in "${pendingMutation.spreadsheetTitle}".`}
                </p>
              </div>
            </div>

            {pendingMutation.kind === 'export-new-leads' && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                <label className="flex items-start gap-2 text-xs text-[#0A1931] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifySalesAfterExport}
                    onChange={(e) => setNotifySalesAfterExport(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300"
                  />
                  <span>Also notify sales team via Gmail after export</span>
                </label>
                {notifySalesAfterExport && (
                  <input
                    type="email"
                    aria-label="Sales team notification email"
                    value={salesNotifyEmail}
                    onChange={(e) => setSalesNotifyEmail(e.target.value)}
                    className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-lg text-[#0A1931]"
                    placeholder={CONTACT_EMAIL}
                  />
                )}
              </div>
            )}

            {pendingMutation.kind === 'send-sales-gmail' && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2 text-xs">
                <label className="block space-y-1">
                  <span className="font-semibold text-[#0A1931]">Recipient Email</span>
                  <input
                    type="email"
                    aria-label="Sales team recipient email"
                    value={pendingMutation.toEmail}
                    onChange={(e) =>
                      setPendingMutation((prev) =>
                        prev && prev.kind === 'send-sales-gmail'
                          ? { ...prev, toEmail: e.target.value }
                          : prev
                      )
                    }
                    className="w-full h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-lg text-[#0A1931]"
                  />
                </label>
                <div className="text-[11px] text-slate-600">
                  <strong>Subject:</strong> {pendingMutation.subject}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                data-testid="google-sheets-confirm-cancel"
                disabled={isMutating}
                onClick={() => setPendingMutation(null)}
                className="h-9 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="google-sheets-confirm-proceed"
                disabled={isMutating}
                onClick={() => void handleConfirmMutation()}
                className="h-9 px-4 rounded-lg bg-[#0A1931] hover:bg-[#13294B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {isMutating ? 'Processing...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
