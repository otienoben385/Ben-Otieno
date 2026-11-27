import type { AgentWorkforceExecutionRecord } from '../server/safariAgentTypes';
import { buildCrmLeadFromBookingRecord } from './agenticWorkforce';
import { GoogleWorkspaceApiError } from './googleSheetsSync';
import type { BookingHistoryEntry } from './loyalty';
import type { CurrencyCode } from './travelLogic';

export interface GoogleTaskListEntry {
  id: string;
  title: string;
  updated?: string;
}

export interface GoogleTaskItem {
  id: string;
  title: string;
  notes?: string;
  due?: string;
  status: 'needsAction' | 'completed';
  completed?: string;
  updated?: string;
}

export interface GoogleTaskCreateInput {
  title: string;
  notes: string;
  due?: string;
  status?: 'needsAction' | 'completed';
}

export interface SafariTaskCandidate {
  syncKey: string;
  recordId: string;
  guestName: string;
  packageTitle: string;
  dueDateStr: string;
  task: GoogleTaskCreateInput;
}

export interface SyncGoogleTasksResult {
  taskListId: string;
  createdCount: number;
  skippedDuplicateCount: number;
  createdTasks: GoogleTaskItem[];
}

function normalizeDueIso(rawDate: string | undefined): string {
  const clean = (rawDate ?? '').trim();
  const datePart = /^\d{4}-\d{2}-\d{2}$/.test(clean) ? clean : '2026-12-20';
  return `${datePart}T00:00:00.000Z`;
}

export function buildTaskCandidateFromRecord(
  record: AgentWorkforceExecutionRecord
): SafariTaskCandidate | null {
  if (record.crmRecord) {
    const crm = record.crmRecord;
    const syncKey = (crm.ref || record.id).trim().toUpperCase();
    const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(crm.travelDate.trim())
      ? crm.travelDate.trim()
      : '2026-12-20';
    const actionPrefix =
      crm.stage === 'deposit_pending'
        ? 'Confirm 30% Deposit & Flight Details'
        : crm.stage === 'confirmed_dispatch'
          ? 'Verify Park Permits & Guide Roster'
          : 'Follow Up Safari Lead';

    const notes = [
      `Booking Ref: ${crm.ref}`,
      `Guest: ${crm.guestName} · ${crm.contact} · ${crm.email}`,
      `Package: ${crm.packageTitle} (${crm.travelers} pax · ${crm.roomPreference})`,
      `Total: $${crm.totalUsd} USD · 30% Deposit: $${crm.depositUsd} USD`,
      crm.notes ? `Notes: ${crm.notes}` : '',
      `[CradleTask:${syncKey}]`,
    ]
      .filter(Boolean)
      .join('\n');

    return {
      syncKey,
      recordId: record.id,
      guestName: crm.guestName,
      packageTitle: crm.packageTitle,
      dueDateStr: dateStr,
      task: {
        title: `${actionPrefix}: ${crm.guestName} (${crm.packageTitle})`,
        notes,
        due: normalizeDueIso(dateStr),
        status: crm.stage === 'completed' ? 'completed' : 'needsAction',
      },
    };
  }

  if (record.icsDispatch) {
    const ics = record.icsDispatch;
    const syncKey = (ics.sourceLeadRef || record.id).trim().toUpperCase();
    const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(ics.dateStr.trim())
      ? ics.dateStr.trim()
      : '2026-12-20';
    const guestName = ics.guestName?.trim() || `${ics.travelers ?? 2} Safari Guests`;

    const notes = [
      `Pickup: ${ics.pickupTime} EAT at ${ics.location}`,
      `Guide: ${ics.driverOrGuide}`,
      ics.vehicleType ? `Vehicle: ${ics.vehicleType}` : '',
      ics.flightRef ? `Flight / Train: ${ics.flightRef}` : '',
      ics.description,
      `[CradleTask:${syncKey}]`,
    ]
      .filter(Boolean)
      .join('\n');

    return {
      syncKey,
      recordId: record.id,
      guestName,
      packageTitle: ics.title,
      dueDateStr: dateStr,
      task: {
        title: `4x4 Dispatch Prep: ${ics.title}`,
        notes,
        due: normalizeDueIso(dateStr),
        status: ics.dispatchStatus === 'completed' ? 'completed' : 'needsAction',
      },
    };
  }

  return null;
}

export function buildSafariTaskCandidates(
  records: AgentWorkforceExecutionRecord[],
  bookingHistory: BookingHistoryEntry[] = [],
  currency: CurrencyCode = 'USD'
): SafariTaskCandidate[] {
  const candidates: SafariTaskCandidate[] = [];
  const seenKeys = new Set<string>();

  for (const rec of records) {
    const cand = buildTaskCandidateFromRecord(rec);
    if (!cand || seenKeys.has(cand.syncKey)) continue;
    seenKeys.add(cand.syncKey);
    candidates.push(cand);
  }

  for (const entry of bookingHistory) {
    const refKey = entry.referenceId.trim().toUpperCase();
    if (!refKey || seenKeys.has(refKey)) continue;
    const derived = buildCrmLeadFromBookingRecord({
      referenceId: entry.referenceId,
      packageId: entry.packageId,
      packageTitle: entry.packageTitle,
      travelDate: entry.travelDate,
      travelers: entry.travelers,
      totalUsd: entry.totalUsd,
      source: entry.source,
      currency,
    });
    const cand = buildTaskCandidateFromRecord(derived);
    if (!cand) continue;
    seenKeys.add(cand.syncKey);
    candidates.push(cand);
  }

  return candidates.sort((a, b) => a.dueDateStr.localeCompare(b.dueDateStr));
}

export function extractSyncedTaskKeys(tasks: GoogleTaskItem[]): Set<string> {
  const keys = new Set<string>();
  const tagRegex = /\[CradleTask:([^\]]+)\]/gi;
  const refRegex = /Booking Ref:\s*([A-Z0-9-]+)/gi;

  for (const task of tasks) {
    const text = `${task.notes ?? ''}\n${task.title ?? ''}`;
    let match: RegExpExecArray | null;
    while ((match = tagRegex.exec(text)) !== null) {
      const clean = match[1].trim().toUpperCase();
      if (clean) keys.add(clean);
    }
    while ((match = refRegex.exec(text)) !== null) {
      const clean = match[1].trim().toUpperCase();
      if (clean) keys.add(clean);
    }
  }
  return keys;
}

export function filterPendingTaskCandidates(
  candidates: SafariTaskCandidate[],
  existingKeys: Set<string>
): SafariTaskCandidate[] {
  const pending: SafariTaskCandidate[] = [];
  const batchSeen = new Set<string>();
  for (const cand of candidates) {
    if (existingKeys.has(cand.syncKey) || batchSeen.has(cand.syncKey)) continue;
    batchSeen.add(cand.syncKey);
    pending.push(cand);
  }
  return pending;
}

async function parseTasksResponse<T>(res: Response): Promise<T> {
  const payload = (await res.json().catch(() => null)) as
    | { error?: { message?: string } }
    | null;
  if (!res.ok) {
    const detail =
      payload?.error?.message ??
      `Google Tasks API request failed with HTTP ${res.status}.`;
    throw new GoogleWorkspaceApiError(detail, res.status);
  }
  return payload as T;
}

export async function listUserTaskLists(
  accessToken: string
): Promise<GoogleTaskListEntry[]> {
  const res = await fetch(
    'https://tasks.googleapis.com/tasks/v1/users/@me/lists?maxResults=50',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await parseTasksResponse<{ items?: GoogleTaskListEntry[] }>(res);
  return Array.isArray(data.items) ? data.items : [];
}

export async function createSafariTaskList(
  accessToken: string,
  title = 'Cradle & Trails Follow-Ups'
): Promise<GoogleTaskListEntry> {
  const res = await fetch(
    'https://tasks.googleapis.com/tasks/v1/users/@me/lists',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title }),
    }
  );
  return parseTasksResponse<GoogleTaskListEntry>(res);
}

export async function listTasksInList(
  accessToken: string,
  taskListId = '@default'
): Promise<GoogleTaskItem[]> {
  const res = await fetch(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(
      taskListId
    )}/tasks?showCompleted=true&showHidden=true&maxResults=100`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await parseTasksResponse<{ items?: GoogleTaskItem[] }>(res);
  return Array.isArray(data.items) ? data.items : [];
}

export async function createTaskInList(
  accessToken: string,
  taskListId: string,
  task: GoogleTaskCreateInput
): Promise<GoogleTaskItem> {
  const res = await fetch(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(
      taskListId
    )}/tasks`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(task),
    }
  );
  return parseTasksResponse<GoogleTaskItem>(res);
}

export async function updateTaskStatusInList(
  accessToken: string,
  taskListId: string,
  taskId: string,
  status: 'needsAction' | 'completed'
): Promise<GoogleTaskItem> {
  const res = await fetch(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(
      taskListId
    )}/tasks/${encodeURIComponent(taskId)}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status,
        completed: status === 'completed' ? new Date().toISOString() : null,
      }),
    }
  );
  return parseTasksResponse<GoogleTaskItem>(res);
}

export async function deleteTaskFromList(
  accessToken: string,
  taskListId: string,
  taskId: string
): Promise<void> {
  const res = await fetch(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(
      taskListId
    )}/tasks/${encodeURIComponent(taskId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok && res.status !== 204) {
    await parseTasksResponse<unknown>(res);
  }
}

export async function syncSafariFollowUpTasks(params: {
  accessToken: string;
  taskListId: string;
  candidates: SafariTaskCandidate[];
}): Promise<SyncGoogleTasksResult> {
  const existing = await listTasksInList(params.accessToken, params.taskListId);
  const existingKeys = extractSyncedTaskKeys(existing);
  const pending = filterPendingTaskCandidates(params.candidates, existingKeys);
  const skippedDuplicateCount = params.candidates.length - pending.length;

  const createdTasks: GoogleTaskItem[] = [];
  for (const item of pending) {
    const created = await createTaskInList(
      params.accessToken,
      params.taskListId,
      item.task
    );
    createdTasks.push(created);
  }

  return {
    taskListId: params.taskListId,
    createdCount: createdTasks.length,
    skippedDuplicateCount,
    createdTasks,
  };
}
