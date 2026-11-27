import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ExternalLink,
  LogOut,
  MapPin,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import type { AgentWorkforceExecutionRecord } from '../server/safariAgentTypes';
import {
  buildSafariCalendarCandidates,
  createGoogleCalendarEvent,
  createSafariOperationsCalendar,
  deleteGoogleCalendarEvent,
  extractScheduledSyncKeys,
  filterPendingCalendarCandidates,
  listCalendarEvents,
  listUserCalendars,
  syncSafariEventsToGoogleCalendar,
  type GoogleCalendarEventItem,
  type GoogleCalendarListEntry,
  type SafariCalendarCandidate,
} from '../utils/googleCalendarSync';
import { GoogleWorkspaceApiError } from '../utils/googleSheetsSync';
import {
  clearCachedAccessToken,
  getAccessToken,
  googleSignIn,
  initWorkspaceAuth,
  logoutWorkspaceAuth,
} from '../utils/googleWorkspaceAuth';
import type { BookingHistoryEntry } from '../utils/loyalty';
import type { CurrencyCode } from '../utils/travelLogic';

interface GoogleCalendarSyncPanelProps {
  records: AgentWorkforceExecutionRecord[];
  bookingHistory?: BookingHistoryEntry[];
  currency?: CurrencyCode;
}

type PendingCalendarMutation =
  | {
      kind: 'create-calendar';
      summary: string;
    }
  | {
      kind: 'sync-events';
      calendarId: string;
      calendarName: string;
      candidates: SafariCalendarCandidate[];
    }
  | {
      kind: 'delete-event';
      calendarId: string;
      calendarName: string;
      eventId: string;
      eventSummary: string;
    };

function formatCalendarDateTime(ev: GoogleCalendarEventItem): string {
  const dt = ev.start?.dateTime ?? ev.start?.date ?? '';
  if (!dt) return 'Scheduled';
  if (dt.length <= 10) return dt;
  return `${dt.slice(0, 10)} · ${dt.slice(11, 16)}`;
}

export function GoogleCalendarSyncPanel({
  records,
  bookingHistory = [],
  currency = 'USD',
}: GoogleCalendarSyncPanelProps) {
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  const [calendars, setCalendars] = useState<GoogleCalendarListEntry[]>([]);
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>('primary');
  const [events, setEvents] = useState<GoogleCalendarEventItem[]>([]);
  const [isLoadingCalendar, setIsLoadingCalendar] = useState<boolean>(false);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [pendingMutation, setPendingMutation] =
    useState<PendingCalendarMutation | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const candidates = useMemo(
    () => buildSafariCalendarCandidates(records, bookingHistory, currency),
    [records, bookingHistory, currency]
  );

  const scheduledSyncKeys = useMemo(
    () => extractScheduledSyncKeys(events),
    [events]
  );

  const pendingCandidates = useMemo(
    () => filterPendingCalendarCandidates(candidates, scheduledSyncKeys),
    [candidates, scheduledSyncKeys]
  );

  const selectedCalendarName = useMemo(() => {
    const found = calendars.find((c) => c.id === selectedCalendarId);
    return found?.summary ?? 'Primary Google Calendar';
  }, [calendars, selectedCalendarId]);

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

  const loadCalendarsAndEvents = async (
    tokenOverride?: string,
    calendarIdOverride?: string
  ) => {
    const token = tokenOverride ?? (await getAccessToken());
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingCalendar(true);
    setFeedback(null);
    try {
      const list = await listUserCalendars(token);
      setCalendars(list);
      const targetId =
        calendarIdOverride ||
        (list.some((c) => c.id === selectedCalendarId)
          ? selectedCalendarId
          : list[0]?.id || 'primary');
      setSelectedCalendarId(targetId);
      const upcoming = await listCalendarEvents(token, targetId);
      setEvents(upcoming);
    } catch (err) {
      handleApiError(err, 'Unable to load Google Calendars or events.');
    } finally {
      setIsLoadingCalendar(false);
    }
  };

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (authedUser, token) => {
        setUser(authedUser);
        setNeedsAuth(false);
        void loadCalendarsAndEvents(token);
      },
      (signedInUserWithoutToken) => {
        setUser(signedInUserWithoutToken);
        setNeedsAuth(true);
      }
    );
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoogleSignIn = async () => {
    setIsLoggingIn(true);
    setFeedback(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setNeedsAuth(false);
      await loadCalendarsAndEvents(result.accessToken);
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
    setCalendars([]);
    setEvents([]);
    setFeedback(null);
  };

  const handleCalendarChange = async (nextCalendarId: string) => {
    setSelectedCalendarId(nextCalendarId);
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingCalendar(true);
    setFeedback(null);
    try {
      const upcoming = await listCalendarEvents(token, nextCalendarId);
      setEvents(upcoming);
    } catch (err) {
      handleApiError(err, 'Failed to load events for the selected calendar.');
    } finally {
      setIsLoadingCalendar(false);
    }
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
      if (pendingMutation.kind === 'create-calendar') {
        const created = await createSafariOperationsCalendar(
          token,
          pendingMutation.summary
        );
        setPendingMutation(null);
        await loadCalendarsAndEvents(token, created.id);
        setFeedback({
          type: 'success',
          text: `Created Google Calendar "${created.summary}" (Africa/Nairobi timezone).`,
        });
        return;
      }

      if (pendingMutation.kind === 'sync-events') {
        let createdCount = 0;
        let skippedCount = 0;

        if (pendingMutation.candidates.length === 1) {
          const single = pendingMutation.candidates[0];
          if (scheduledSyncKeys.has(single.syncKey)) {
            skippedCount = 1;
          } else {
            await createGoogleCalendarEvent(
              token,
              pendingMutation.calendarId,
              single.event
            );
            createdCount = 1;
          }
        } else {
          const result = await syncSafariEventsToGoogleCalendar({
            accessToken: token,
            calendarId: pendingMutation.calendarId,
            candidates: pendingMutation.candidates,
          });
          createdCount = result.createdCount;
          skippedCount = result.skippedDuplicateCount;
        }

        const refreshed = await listCalendarEvents(
          token,
          pendingMutation.calendarId
        );
        setEvents(refreshed);
        setPendingMutation(null);
        setFeedback({
          type: 'success',
          text:
            createdCount === 0
              ? `All ${skippedCount} safari dispatch/booking event(s) are already scheduled in "${pendingMutation.calendarName}".`
              : `Scheduled ${createdCount} safari event(s) on "${pendingMutation.calendarName}"${
                  skippedCount > 0 ? ` (${skippedCount} duplicate(s) skipped)` : ''
                }.`,
        });
        return;
      }

      await deleteGoogleCalendarEvent(
        token,
        pendingMutation.calendarId,
        pendingMutation.eventId
      );
      const refreshed = await listCalendarEvents(
        token,
        pendingMutation.calendarId
      );
      setEvents(refreshed);
      const removedSummary = pendingMutation.eventSummary;
      setPendingMutation(null);
      setFeedback({
        type: 'success',
        text: `Removed "${removedSummary}" from Google Calendar.`,
      });
    } catch (err) {
      setPendingMutation(null);
      handleApiError(err, 'Unable to update Google Calendar.');
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <div
      data-testid="google-calendar-sync-panel"
      className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#FAF8F5]/70 text-[#0A1931]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A6608]">
            <Calendar className="w-4 h-4" aria-hidden="true" />
            <span>Google Calendar Dispatch &amp; Departures</span>
          </div>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#0A1931]">
            Schedule Safari Dispatches &amp; Guest Departures to Google Calendar
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Sync 4x4 pickup manifests, KPSGA guide assignments, and confirmed
            guest departure dates directly into your Google Calendar in East
            Africa Time (EAT).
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
              data-testid="google-calendar-signout-btn"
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
          data-testid="google-calendar-feedback"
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
        data-testid="staged-calendar-summary"
        className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
      >
        <div className="flex items-center gap-2 text-[#0A1931]">
          <CalendarPlus className="w-4 h-4 text-[#8A6608] shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">{candidates.length}</strong> safari
            departure/dispatch{candidates.length === 1 ? '' : 'es'} staged
            {!needsAuth
              ? ` (${pendingCandidates.length} unscheduled on "${selectedCalendarName}")`
              : ''}
          </span>
        </div>

        {!needsAuth && (
          <button
            type="button"
            data-testid="calendar-sync-new-btn"
            disabled={isMutating || pendingCandidates.length === 0}
            onClick={() =>
              setPendingMutation({
                kind: 'sync-events',
                calendarId: selectedCalendarId,
                calendarName: selectedCalendarName,
                candidates: pendingCandidates,
              })
            }
            className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Schedule New Events ({pendingCandidates.length})</span>
          </button>
        )}
      </div>

      {needsAuth ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 border border-[#D4AF37]/50 text-[#8A6608] flex items-center justify-center mx-auto">
            <Calendar className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h4 className="font-display text-lg font-semibold text-[#0A1931]">
              Sign in with Google to Sync Safari Dispatches
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Authorize Google Calendar to view your operations schedule, create
              a dedicated Safari Dispatches calendar, and push pickup manifests
              with zero duplicates.
            </p>
          </div>

          <div className="pt-1 flex justify-center">
            <button
              type="button"
              data-testid="google-calendar-signin-btn"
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
          {/* Calendar Selector & Creation Bar */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="text-xs font-semibold text-[#0A1931]">
                Target Calendar:
                <select
                  aria-label="Select Google Calendar"
                  value={selectedCalendarId}
                  onChange={(e) => void handleCalendarChange(e.target.value)}
                  className="ml-2 h-9 px-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
                >
                  {calendars.length === 0 ? (
                    <option value="primary">Primary Google Calendar</option>
                  ) : (
                    calendars.map((cal) => (
                      <option key={cal.id} value={cal.id}>
                        {cal.summary}
                        {cal.primary ? ' (Primary)' : ''}
                      </option>
                    ))
                  )}
                </select>
              </label>

              <button
                type="button"
                data-testid="google-calendar-refresh-btn"
                disabled={isLoadingCalendar}
                onClick={() => void loadCalendarsAndEvents()}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-[#0A1931] cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isLoadingCalendar ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
            </div>

            <button
              type="button"
              data-testid="google-calendar-create-btn"
              disabled={isMutating}
              onClick={() =>
                setPendingMutation({
                  kind: 'create-calendar',
                  summary: 'Cradle & Trails Safari Dispatches',
                })
              }
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0A1931] hover:bg-[#13294B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <CalendarPlus className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>Create Safari Dispatch Calendar</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Staged Dispatches & Bookings */}
            <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <h4 className="text-sm font-semibold text-[#0A1931]">
                Staged Safari Dispatches &amp; Departures
              </h4>
              {candidates.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">
                  Submit a safari booking or create a 4x4 Dispatch in the CRM Desk
                  to stage calendar events here.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {candidates.map((cand) => {
                    const isSynced = scheduledSyncKeys.has(cand.syncKey);
                    return (
                      <li
                        key={cand.recordId}
                        className="py-2.5 flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="font-semibold text-[#0A1931] truncate">
                            {cand.event.summary}
                          </div>
                          <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-2">
                            <span className="font-mono tabular-nums">
                              {cand.dateStr} · {cand.pickupTime} EAT
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#8A6608]" aria-hidden="true" />
                              {cand.location}
                            </span>
                          </div>
                        </div>
                        {isSynced ? (
                          <span className="text-[11px] font-semibold text-emerald-700 shrink-0 pt-0.5">
                            Scheduled
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() =>
                              setPendingMutation({
                                kind: 'sync-events',
                                calendarId: selectedCalendarId,
                                calendarName: selectedCalendarName,
                                candidates: [cand],
                              })
                            }
                            className="h-7 px-2.5 rounded-md bg-amber-50 border border-[#D4AF37]/60 hover:bg-amber-100 text-[#0A1931] text-[11px] font-semibold shrink-0 cursor-pointer"
                          >
                            Add
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Upcoming Live Google Calendar Events */}
            <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[#0A1931] truncate">
                  Upcoming Events ({selectedCalendarName})
                </h4>
                <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                  {events.length} shown
                </span>
              </div>

              {isLoadingCalendar ? (
                <p className="text-xs text-slate-500 py-3">
                  Loading Google Calendar events...
                </p>
              ) : events.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">
                  No upcoming events found on this calendar.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {events.map((ev) => (
                    <li
                      key={ev.id}
                      className="py-2.5 flex items-start justify-between gap-2 text-xs"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-semibold text-[#0A1931] truncate">
                          {ev.summary || '(Untitled Event)'}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                          {formatCalendarDateTime(ev)}
                          {ev.location ? ` · ${ev.location}` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {ev.htmlLink && (
                          <a
                            href={ev.htmlLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${ev.summary || 'event'} in Google Calendar`}
                            className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-[#8A6608]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        )}
                        <button
                          type="button"
                          aria-label={`Remove ${ev.summary || 'event'} from calendar`}
                          disabled={isMutating}
                          onClick={() =>
                            setPendingMutation({
                              kind: 'delete-event',
                              calendarId: selectedCalendarId,
                              calendarName: selectedCalendarName,
                              eventId: ev.id,
                              eventSummary: ev.summary || 'Untitled Event',
                            })
                          }
                          className="p-1.5 rounded-md border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-600 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Explicit Confirmation Modal for Mutating / Destructive Google Calendar Operations */}
      {pendingMutation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1931]/70 backdrop-blur-xs"
          onClick={() => !isMutating && setPendingMutation(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-confirm-title"
            data-testid="google-calendar-confirm-dialog"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h4
                  id="calendar-confirm-title"
                  className="font-display text-lg font-semibold text-[#0A1931]"
                >
                  {pendingMutation.kind === 'create-calendar'
                    ? 'Create Safari Operations Calendar?'
                    : pendingMutation.kind === 'delete-event'
                      ? `Delete "${pendingMutation.eventSummary}"?`
                      : `Schedule ${pendingMutation.candidates.length} Safari Event(s)?`}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {pendingMutation.kind === 'create-calendar'
                    ? `This will create a new secondary Google Calendar named "${pendingMutation.summary}" in Africa/Nairobi timezone.`
                    : pendingMutation.kind === 'delete-event'
                      ? `This will permanently delete "${pendingMutation.eventSummary}" from "${pendingMutation.calendarName}".`
                      : `This will create ${pendingMutation.candidates.length} event(s) on "${pendingMutation.calendarName}" with pickup details and reminders.`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                data-testid="google-calendar-confirm-cancel"
                disabled={isMutating}
                onClick={() => setPendingMutation(null)}
                className="h-9 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="google-calendar-confirm-proceed"
                disabled={isMutating}
                onClick={() => void handleConfirmMutation()}
                className={`h-9 px-4 rounded-lg text-white text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                  pendingMutation.kind === 'delete-event'
                    ? 'bg-rose-700 hover:bg-rose-800'
                    : 'bg-[#0A1931] hover:bg-[#13294B]'
                }`}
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
