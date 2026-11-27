import fs from 'node:fs';
import path from 'node:path';
import type {
  AgentCrmStage,
  AgentDispatchStatus,
  AgentWorkforceExecutionRecord,
} from './safariAgentTypes.ts';
import {
  removeWorkforceRecord,
  sanitizeWorkforceLog,
  updateDispatchRecordStatus,
  updateWorkforceRecordStage,
  upsertWorkforceRecords,
} from '../utils/agenticWorkforce.ts';

export const DEFAULT_CRM_DISPATCH_STORE_PATH = path.resolve(
  process.cwd(),
  '.data',
  'crm-dispatch-log.json'
);

export function readDeskLogsFromFile(
  filePath: string = DEFAULT_CRM_DISPATCH_STORE_PATH
): AgentWorkforceExecutionRecord[] {
  try {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw.trim()) return [];
    const parsed = JSON.parse(raw) as unknown;
    return sanitizeWorkforceLog(parsed);
  } catch {
    return [];
  }
}

export function writeDeskLogsToFile(
  records: AgentWorkforceExecutionRecord[],
  filePath: string = DEFAULT_CRM_DISPATCH_STORE_PATH
): AgentWorkforceExecutionRecord[] {
  const sanitized = sanitizeWorkforceLog(records);
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(sanitized, null, 2), 'utf8');
  return sanitized;
}

export function upsertDeskLogs(
  incomingRaw: unknown,
  filePath: string = DEFAULT_CRM_DISPATCH_STORE_PATH
): {
  added: AgentWorkforceExecutionRecord[];
  records: AgentWorkforceExecutionRecord[];
} {
  const list = Array.isArray(incomingRaw) ? incomingRaw : [incomingRaw];
  const added = sanitizeWorkforceLog(list);
  const existing = readDeskLogsFromFile(filePath);
  const merged = upsertWorkforceRecords(existing, added);
  const saved = writeDeskLogsToFile(merged, filePath);
  return { added, records: saved };
}

export interface DeskLogPatchPayload {
  stage?: AgentCrmStage;
  dispatchStatus?: AgentDispatchStatus;
  driverOrGuide?: string;
  location?: string;
  pickupTime?: string;
  vehicleType?: string;
  flightRef?: string;
  notes?: string;
}

export function patchDeskLog(
  recordId: string,
  patch: DeskLogPatchPayload,
  filePath: string = DEFAULT_CRM_DISPATCH_STORE_PATH
): {
  updated: AgentWorkforceExecutionRecord | null;
  records: AgentWorkforceExecutionRecord[];
} {
  let records = readDeskLogsFromFile(filePath);
  const exists = records.some((r) => r.id === recordId);
  if (!exists) {
    return { updated: null, records };
  }

  if (patch.stage) {
    records = updateWorkforceRecordStage(records, recordId, patch.stage);
  }

  if (
    patch.dispatchStatus ||
    patch.driverOrGuide !== undefined ||
    patch.location !== undefined ||
    patch.pickupTime !== undefined ||
    patch.vehicleType !== undefined ||
    patch.flightRef !== undefined
  ) {
    const current = records.find((r) => r.id === recordId);
    const currentStatus =
      patch.dispatchStatus ?? current?.icsDispatch?.dispatchStatus ?? 'scheduled';
    records = updateDispatchRecordStatus(records, recordId, currentStatus, {
      ...(typeof patch.driverOrGuide === 'string' && patch.driverOrGuide.trim()
        ? { driverOrGuide: patch.driverOrGuide.trim() }
        : {}),
      ...(typeof patch.location === 'string' && patch.location.trim()
        ? { location: patch.location.trim() }
        : {}),
      ...(typeof patch.pickupTime === 'string' && /^\d{2}:\d{2}$/.test(patch.pickupTime.trim())
        ? { pickupTime: patch.pickupTime.trim() }
        : {}),
      ...(typeof patch.vehicleType === 'string' && patch.vehicleType.trim()
        ? { vehicleType: patch.vehicleType.trim() }
        : {}),
      ...(typeof patch.flightRef === 'string'
        ? { flightRef: patch.flightRef.trim() }
        : {}),
    });
  }

  if (typeof patch.notes === 'string') {
    const cleanNotes = patch.notes.trim().slice(0, 600);
    const nowIso = new Date().toISOString();
    records = records.map((rec) =>
      rec.id === recordId && rec.crmRecord
        ? {
            ...rec,
            updatedAt: nowIso,
            crmRecord: { ...rec.crmRecord, notes: cleanNotes },
          }
        : rec
    );
  }

  const saved = writeDeskLogsToFile(records, filePath);
  const updated = saved.find((r) => r.id === recordId) ?? null;
  return { updated, records: saved };
}

export function deleteDeskLog(
  recordId: string,
  filePath: string = DEFAULT_CRM_DISPATCH_STORE_PATH
): {
  removed: boolean;
  records: AgentWorkforceExecutionRecord[];
} {
  const existing = readDeskLogsFromFile(filePath);
  const next = removeWorkforceRecord(existing, recordId);
  const removed = next.length < existing.length;
  const saved = writeDeskLogsToFile(next, filePath);
  return { removed, records: saved };
}

export function clearDeskLogs(
  filePath: string = DEFAULT_CRM_DISPATCH_STORE_PATH
): AgentWorkforceExecutionRecord[] {
  return writeDeskLogsToFile([], filePath);
}
