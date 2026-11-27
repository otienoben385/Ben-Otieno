import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  ListChecks,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import type { AgentWorkforceExecutionRecord } from '../server/safariAgentTypes';
import { GoogleWorkspaceApiError } from '../utils/googleSheetsSync';
import {
  buildSafariTaskCandidates,
  createSafariTaskList,
  createTaskInList,
  deleteTaskFromList,
  extractSyncedTaskKeys,
  filterPendingTaskCandidates,
  listTasksInList,
  listUserTaskLists,
  syncSafariFollowUpTasks,
  updateTaskStatusInList,
  type GoogleTaskItem,
  type GoogleTaskListEntry,
  type SafariTaskCandidate,
} from '../utils/googleTasksSync';
import {
  clearCachedAccessToken,
  getAccessToken,
  googleSignIn,
  initWorkspaceAuth,
  logoutWorkspaceAuth,
} from '../utils/googleWorkspaceAuth';
import type { BookingHistoryEntry } from '../utils/loyalty';
import type { CurrencyCode } from '../utils/travelLogic';

interface GoogleTasksSyncPanelProps {
  records: AgentWorkforceExecutionRecord[];
  bookingHistory?: BookingHistoryEntry[];
  currency?: CurrencyCode;
}

type PendingTaskMutation =
  | {
      kind: 'create-list';
      title: string;
    }
  | {
      kind: 'sync-candidates';
      taskListId: string;
      taskListTitle: string;
      candidates: SafariTaskCandidate[];
    }
  | {
      kind: 'create-custom';
      taskListId: string;
      taskListTitle: string;
      title: string;
      dueDate: string;
      notes: string;
    }
  | {
      kind: 'toggle-status';
      taskListId: string;
      taskId: string;
      taskTitle: string;
      nextStatus: 'needsAction' | 'completed';
    }
  | {
      kind: 'delete-task';
      taskListId: string;
      taskId: string;
      taskTitle: string;
    };

export function GoogleTasksSyncPanel({
  records,
  bookingHistory = [],
  currency = 'USD',
}: GoogleTasksSyncPanelProps) {
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  const [taskLists, setTaskLists] = useState<GoogleTaskListEntry[]>([]);
  const [selectedListId, setSelectedListId] = useState<string>('@default');
  const [tasks, setTasks] = useState<GoogleTaskItem[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState<boolean>(false);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [pendingMutation, setPendingMutation] =
    useState<PendingTaskMutation | null>(null);

  const [customTitle, setCustomTitle] = useState<string>('');
  const [customDue, setCustomDue] = useState<string>('2026-12-20');
  const [customNotes, setCustomNotes] = useState<string>('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const candidates = useMemo(
    () => buildSafariTaskCandidates(records, bookingHistory, currency),
    [records, bookingHistory, currency]
  );

  const syncedKeys = useMemo(() => extractSyncedTaskKeys(tasks), [tasks]);

  const pendingCandidates = useMemo(
    () => filterPendingTaskCandidates(candidates, syncedKeys),
    [candidates, syncedKeys]
  );

  const selectedListTitle = useMemo(() => {
    const found = taskLists.find((l) => l.id === selectedListId);
    return found?.title ?? 'My Tasks';
  }, [taskLists, selectedListId]);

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

  const loadTaskListsAndItems = async (
    tokenOverride?: string,
    listIdOverride?: string
  ) => {
    const token = tokenOverride ?? (await getAccessToken());
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingTasks(true);
    setFeedback(null);
    try {
      const lists = await listUserTaskLists(token);
      setTaskLists(lists);
      const targetId =
        listIdOverride ||
        (lists.some((l) => l.id === selectedListId)
          ? selectedListId
          : lists[0]?.id || '@default');
      setSelectedListId(targetId);
      const items = await listTasksInList(token, targetId);
      setTasks(items);
    } catch (err) {
      handleApiError(err, 'Unable to load Google Tasks lists.');
    } finally {
      setIsLoadingTasks(false);
    }
  };

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (authedUser, token) => {
        setUser(authedUser);
        setNeedsAuth(false);
        void loadTaskListsAndItems(token);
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
      await loadTaskListsAndItems(result.accessToken);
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
    setTaskLists([]);
    setTasks([]);
    setFeedback(null);
  };

  const handleListChange = async (nextListId: string) => {
    setSelectedListId(nextListId);
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingTasks(true);
    setFeedback(null);
    try {
      const items = await listTasksInList(token, nextListId);
      setTasks(items);
    } catch (err) {
      handleApiError(err, 'Unable to load tasks for the selected list.');
    } finally {
      setIsLoadingTasks(false);
    }
  };

  const handleCustomTaskSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = customTitle.trim();
    if (!cleanTitle) {
      setFeedback({
        type: 'error',
        text: 'Enter a task title before adding to Google Tasks.',
      });
      return;
    }
    setPendingMutation({
      kind: 'create-custom',
      taskListId: selectedListId,
      taskListTitle: selectedListTitle,
      title: cleanTitle,
      dueDate: customDue,
      notes: customNotes.trim(),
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
      if (pendingMutation.kind === 'create-list') {
        const created = await createSafariTaskList(token, pendingMutation.title);
        setPendingMutation(null);
        await loadTaskListsAndItems(token, created.id);
        setFeedback({
          type: 'success',
          text: `Created Google Tasks list "${created.title}".`,
        });
        return;
      }

      if (pendingMutation.kind === 'sync-candidates') {
        let createdCount = 0;
        let skippedCount = 0;
        if (pendingMutation.candidates.length === 1) {
          const single = pendingMutation.candidates[0];
          if (syncedKeys.has(single.syncKey)) {
            skippedCount = 1;
          } else {
            await createTaskInList(
              token,
              pendingMutation.taskListId,
              single.task
            );
            createdCount = 1;
          }
        } else {
          const res = await syncSafariFollowUpTasks({
            accessToken: token,
            taskListId: pendingMutation.taskListId,
            candidates: pendingMutation.candidates,
          });
          createdCount = res.createdCount;
          skippedCount = res.skippedDuplicateCount;
        }
        const refreshed = await listTasksInList(token, pendingMutation.taskListId);
        setTasks(refreshed);
        setPendingMutation(null);
        setFeedback({
          type: 'success',
          text:
            createdCount === 0
              ? `All ${skippedCount} follow-up task(s) are already in "${pendingMutation.taskListTitle}".`
              : `Created ${createdCount} follow-up task(s) in "${pendingMutation.taskListTitle}"${
                  skippedCount > 0 ? ` (${skippedCount} duplicate(s) skipped)` : ''
                }.`,
        });
        return;
      }

      if (pendingMutation.kind === 'create-custom') {
        await createTaskInList(token, pendingMutation.taskListId, {
          title: pendingMutation.title,
          notes: pendingMutation.notes,
          ...(pendingMutation.dueDate
            ? { due: `${pendingMutation.dueDate}T00:00:00.000Z` }
            : {}),
        });
        const refreshed = await listTasksInList(token, pendingMutation.taskListId);
        setTasks(refreshed);
        const createdTitle = pendingMutation.title;
        setCustomTitle('');
        setCustomNotes('');
        setPendingMutation(null);
        setFeedback({
          type: 'success',
          text: `Added "${createdTitle}" to "${pendingMutation.taskListTitle}".`,
        });
        return;
      }

      if (pendingMutation.kind === 'toggle-status') {
        await updateTaskStatusInList(
          token,
          pendingMutation.taskListId,
          pendingMutation.taskId,
          pendingMutation.nextStatus
        );
        const refreshed = await listTasksInList(token, pendingMutation.taskListId);
        setTasks(refreshed);
        const title = pendingMutation.taskTitle;
        const nextStatus = pendingMutation.nextStatus;
        setPendingMutation(null);
        setFeedback({
          type: 'success',
          text: `Marked "${title}" as ${
            nextStatus === 'completed' ? 'completed' : 'needs action'
          }.`,
        });
        return;
      }

      await deleteTaskFromList(
        token,
        pendingMutation.taskListId,
        pendingMutation.taskId
      );
      const refreshed = await listTasksInList(token, pendingMutation.taskListId);
      setTasks(refreshed);
      const removedTitle = pendingMutation.taskTitle;
      setPendingMutation(null);
      setFeedback({
        type: 'success',
        text: `Deleted "${removedTitle}" from Google Tasks.`,
      });
    } catch (err) {
      setPendingMutation(null);
      handleApiError(err, 'Unable to update Google Tasks.');
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <div
      data-testid="google-tasks-sync-panel"
      className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#FAF8F5]/70 text-[#0A1931]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A6608]">
            <ListChecks className="w-4 h-4" aria-hidden="true" />
            <span>Google Tasks Sales &amp; Operations Checklists</span>
          </div>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#0A1931]">
            Track Booking Follow-Ups &amp; Safari Prep in Google Tasks
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Sync 30% deposit follow-ups, passport/flight verifications, and
            4x4 dispatch prep tasks directly into your team&apos;s Google Tasks
            lists without duplicating refs.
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
              data-testid="google-tasks-signout-btn"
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
          data-testid="google-tasks-feedback"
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
        data-testid="staged-tasks-summary"
        className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
      >
        <div className="flex items-center gap-2 text-[#0A1931]">
          <ListChecks className="w-4 h-4 text-[#8A6608] shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">{candidates.length}</strong> safari
            follow-up task{candidates.length === 1 ? '' : 's'} staged
            {!needsAuth
              ? ` (${pendingCandidates.length} unadded in "${selectedListTitle}")`
              : ''}
          </span>
        </div>

        {!needsAuth && (
          <button
            type="button"
            data-testid="tasks-sync-new-btn"
            disabled={isMutating || pendingCandidates.length === 0}
            onClick={() =>
              setPendingMutation({
                kind: 'sync-candidates',
                taskListId: selectedListId,
                taskListTitle: selectedListTitle,
                candidates: pendingCandidates,
              })
            }
            className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Push New Follow-Up Tasks ({pendingCandidates.length})</span>
          </button>
        )}
      </div>

      {needsAuth ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 border border-[#D4AF37]/50 text-[#8A6608] flex items-center justify-center mx-auto">
            <ListChecks className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h4 className="font-display text-lg font-semibold text-[#0A1931]">
              Sign in with Google to Manage Safari Tasks
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Authorize Google Tasks to push lead follow-up checklists, track
              deposit confirmations, and check off completed dispatch items.
            </p>
          </div>

          <div className="pt-1 flex justify-center">
            <button
              type="button"
              data-testid="google-tasks-signin-btn"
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
          {/* Task List Selector & Create List Bar */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="text-xs font-semibold text-[#0A1931]">
                Task List:
                <select
                  aria-label="Select Google Tasks list"
                  value={selectedListId}
                  onChange={(e) => void handleListChange(e.target.value)}
                  className="ml-2 h-9 px-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
                >
                  {taskLists.length === 0 ? (
                    <option value="@default">My Tasks</option>
                  ) : (
                    taskLists.map((list) => (
                      <option key={list.id} value={list.id}>
                        {list.title}
                      </option>
                    ))
                  )}
                </select>
              </label>

              <button
                type="button"
                data-testid="google-tasks-refresh-btn"
                disabled={isLoadingTasks}
                onClick={() => void loadTaskListsAndItems()}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-[#0A1931] cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isLoadingTasks ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
            </div>

            <button
              type="button"
              data-testid="google-tasks-create-list-btn"
              disabled={isMutating}
              onClick={() =>
                setPendingMutation({
                  kind: 'create-list',
                  title: 'Cradle & Trails Follow-Ups',
                })
              }
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0A1931] hover:bg-[#13294B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>Create Safari Follow-Ups List</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Quick Add Task + Staged Leads */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 space-y-4">
              <form onSubmit={handleCustomTaskSubmit} className="space-y-2.5">
                <h4 className="text-sm font-semibold text-[#0A1931]">
                  Add Quick Operational Task
                </h4>
                <input
                  type="text"
                  aria-label="New Google Task title"
                  placeholder="e.g. Confirm Maasai Mara balloon permits"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="date"
                    aria-label="Task due date"
                    value={customDue}
                    onChange={(e) => setCustomDue(e.target.value)}
                    className="h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
                  />
                  <button
                    type="submit"
                    disabled={isMutating || !customTitle.trim()}
                    className="h-9 px-3 rounded-lg bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Add Task
                  </button>
                </div>
                <textarea
                  rows={2}
                  aria-label="Task notes"
                  placeholder="Optional guest contact or lodge notes..."
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
                />
              </form>

              <div className="pt-3 border-t border-slate-100 space-y-2">
                <h5 className="text-xs font-semibold text-[#0A1931]">
                  Staged Booking Follow-Ups ({candidates.length})
                </h5>
                {candidates.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Submit a booking or log a CRM lead to stage tasks here.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                    {candidates.map((cand) => {
                      const isAdded = syncedKeys.has(cand.syncKey);
                      return (
                        <li
                          key={cand.recordId}
                          className="py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-[#0A1931] truncate">
                              {cand.guestName} · {cand.packageTitle}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500">
                              Due {cand.dueDateStr} · {cand.syncKey}
                            </div>
                          </div>
                          {isAdded ? (
                            <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                              Synced
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() =>
                                setPendingMutation({
                                  kind: 'sync-candidates',
                                  taskListId: selectedListId,
                                  taskListTitle: selectedListTitle,
                                  candidates: [cand],
                                })
                              }
                              className="h-7 px-2.5 rounded-md bg-amber-50 border border-[#D4AF37]/60 hover:bg-amber-100 text-[#0A1931] text-[11px] font-semibold shrink-0 cursor-pointer"
                            >
                              Push
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            {/* Live Google Tasks List */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[#0A1931] truncate">
                  Tasks in "{selectedListTitle}"
                </h4>
                <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                  {tasks.length} item(s)
                </span>
              </div>

              {isLoadingTasks ? (
                <p className="text-xs text-slate-500 py-3">
                  Loading tasks from Google Tasks...
                </p>
              ) : tasks.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">
                  This task list is empty. Push staged follow-ups or add a task
                  on the left.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {tasks.map((task) => {
                    const isCompleted = task.status === 'completed';
                    return (
                      <li
                        key={task.id}
                        className="py-2.5 flex items-start justify-between gap-2 text-xs"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <button
                            type="button"
                            aria-label={
                              isCompleted
                                ? `Reopen "${task.title}"`
                                : `Mark "${task.title}" completed`
                            }
                            disabled={isMutating}
                            onClick={() =>
                              setPendingMutation({
                                kind: 'toggle-status',
                                taskListId: selectedListId,
                                taskId: task.id,
                                taskTitle: task.title,
                                nextStatus: isCompleted
                                  ? 'needsAction'
                                  : 'completed',
                              })
                            }
                            className="mt-0.5 text-[#8A6608] hover:text-[#0A1931] cursor-pointer shrink-0"
                          >
                            {isCompleted ? (
                              <CheckCircle2
                                className="w-4 h-4 text-emerald-700"
                                aria-hidden="true"
                              />
                            ) : (
                              <Circle className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>

                          <div className="space-y-0.5 min-w-0">
                            <div
                              className={`font-semibold ${
                                isCompleted
                                  ? 'line-through text-slate-400'
                                  : 'text-[#0A1931]'
                              }`}
                            >
                              {task.title}
                            </div>
                            {task.due && (
                              <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                                Due {task.due.slice(0, 10)}
                              </div>
                            )}
                            {task.notes && (
                              <p className="text-[11px] text-slate-600 line-clamp-2 whitespace-pre-line">
                                {task.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-label={`Delete "${task.title}"`}
                          disabled={isMutating}
                          onClick={() =>
                            setPendingMutation({
                              kind: 'delete-task',
                              taskListId: selectedListId,
                              taskId: task.id,
                              taskTitle: task.title,
                            })
                          }
                          className="p-1.5 rounded-md border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-600 hover:text-rose-700 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Explicit Confirmation Modal for Mutating / Destructive Google Tasks Operations */}
      {pendingMutation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1931]/70 backdrop-blur-xs"
          onClick={() => !isMutating && setPendingMutation(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tasks-confirm-title"
            data-testid="google-tasks-confirm-dialog"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h4
                  id="tasks-confirm-title"
                  className="font-display text-lg font-semibold text-[#0A1931]"
                >
                  {pendingMutation.kind === 'create-list'
                    ? 'Create Google Tasks List?'
                    : pendingMutation.kind === 'sync-candidates'
                      ? `Push ${pendingMutation.candidates.length} Follow-Up Task(s)?`
                      : pendingMutation.kind === 'create-custom'
                        ? 'Add Task to Google Tasks?'
                        : pendingMutation.kind === 'toggle-status'
                          ? `Update Task Status?`
                          : `Delete "${pendingMutation.taskTitle}"?`}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {pendingMutation.kind === 'create-list'
                    ? `This will create a new Google Tasks list named "${pendingMutation.title}".`
                    : pendingMutation.kind === 'sync-candidates'
                      ? `This will create ${pendingMutation.candidates.length} unadded follow-up task(s) in "${pendingMutation.taskListTitle}".`
                      : pendingMutation.kind === 'create-custom'
                        ? `This will add "${pendingMutation.title}" to "${pendingMutation.taskListTitle}".`
                        : pendingMutation.kind === 'toggle-status'
                          ? `This will mark "${pendingMutation.taskTitle}" as ${
                              pendingMutation.nextStatus === 'completed'
                                ? 'completed'
                                : 'needs action'
                            }.`
                          : `This will permanently delete "${pendingMutation.taskTitle}" from Google Tasks.`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                data-testid="google-tasks-confirm-cancel"
                disabled={isMutating}
                onClick={() => setPendingMutation(null)}
                className="h-9 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="google-tasks-confirm-proceed"
                disabled={isMutating}
                onClick={() => void handleConfirmMutation()}
                className={`h-9 px-4 rounded-lg text-white text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                  pendingMutation.kind === 'delete-task'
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
