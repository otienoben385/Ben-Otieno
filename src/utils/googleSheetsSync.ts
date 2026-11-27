import { CONTACT_EMAIL, TOUR_PACKAGES, type TourPackage } from '../data/tours';
import type { AgentWorkforceExecutionRecord } from '../server/safariAgentTypes';
import { buildCrmLeadFromBookingRecord } from './agenticWorkforce';
import type { BookingHistoryEntry } from './loyalty';
import type { CurrencyCode } from './travelLogic';

export interface DriveSpreadsheetFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface SpreadsheetTabInfo {
  sheetId: number;
  title: string;
  rowCount?: number;
  columnCount?: number;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl?: string;
  sheets: SpreadsheetTabInfo[];
}

export interface ParsedSheetTable {
  headers: string[];
  rows: string[][];
  totalRows: number;
}

export const CRM_SHEET_HEADERS = [
  'Ref',
  'Created At',
  'Agent',
  'Stage',
  'Guest Name',
  'Phone / WhatsApp',
  'Email',
  'Package',
  'Departure City',
  'Budget Tier',
  'Travel Date',
  'Travelers',
  'Rooming',
  'Total USD',
  '30% Deposit USD',
  'Arrival / Flight',
  'Notes',
] as const;

export const PACKAGE_CATALOG_SHEET_HEADERS = [
  'Package ID',
  'Title',
  'Category',
  'Region',
  'Duration',
  'Days',
  'Base Rate USD',
  '30% Deposit USD',
  'Private Upgrade / Guest USD',
  'Date Window',
  'Summary',
] as const;

export function sanitizeSpreadsheetIdInput(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  const urlMatch = /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/.exec(trimmed);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }
  const cleanId = trimmed.replace(/[^a-zA-Z0-9-_]/g, '');
  return cleanId;
}

export function encodeSheetRange(tabTitle: string, cellRange = 'A1:Z200'): string {
  const safeTab = tabTitle.replace(/'/g, "''");
  const cleanRange = cellRange.trim() || 'A1:Z200';
  return `'${safeTab}'!${cleanRange}`;
}

export function buildDriveSpreadsheetsListUrl(searchQuery = ''): string {
  const cleanSearch = searchQuery.trim().replace(/['\\]/g, '');
  const clauses = [
    "mimeType='application/vnd.google-apps.spreadsheet'",
    'trashed=false',
  ];
  if (cleanSearch.length > 0) {
    clauses.push(`name contains '${cleanSearch}'`);
  }
  const params = new URLSearchParams({
    q: clauses.join(' and '),
    orderBy: 'modifiedTime desc',
    pageSize: '25',
    fields: 'files(id,name,modifiedTime,webViewLink)',
  });
  return `https://www.googleapis.com/drive/v3/files?${params.toString()}`;
}

export function formatRecordsToSheetRows(
  records: AgentWorkforceExecutionRecord[],
  includeHeader = true
): string[][] {
  const dataRows = records.map((rec) => {
    const crm = rec.crmRecord;
    const dispatch = rec.icsDispatch;
    return [
      crm?.ref ?? rec.id,
      rec.createdAt,
      rec.agentName,
      crm?.stage ?? dispatch?.dispatchStatus ?? rec.kind,
      crm?.guestName ?? dispatch?.guestName ?? rec.title,
      crm?.contact ?? '',
      crm?.email ?? '',
      crm?.packageTitle ?? dispatch?.title ?? rec.title,
      crm?.departureCity ?? dispatch?.location ?? '',
      crm?.budgetLevel ?? '',
      crm?.travelDate ?? dispatch?.dateStr ?? '',
      crm ? String(crm.travelers) : dispatch?.travelers ? String(dispatch.travelers) : '',
      crm?.roomPreference ?? '',
      crm ? String(crm.totalUsd) : '',
      crm ? String(crm.depositUsd) : '',
      dispatch?.flightRef ?? '',
      crm?.notes ?? dispatch?.description ?? rec.summary,
    ];
  });

  if (!includeHeader) {
    return dataRows;
  }
  return [[...CRM_SHEET_HEADERS], ...dataRows];
}

export function formatPackagesToSheetRows(
  packages: TourPackage[] = TOUR_PACKAGES,
  includeHeader = true
): string[][] {
  const dataRows = packages.map((pkg) => [
    pkg.id,
    pkg.title,
    pkg.category,
    pkg.regionLabel,
    pkg.durationLabel,
    String(pkg.days),
    String(pkg.priceUsd),
    String(Math.round(pkg.priceUsd * 0.3)),
    String(pkg.privateUpgradePerGuestUsd),
    pkg.dateWindowLabel ?? 'Year-round',
    pkg.summary,
  ]);

  if (!includeHeader) {
    return dataRows;
  }
  return [[...PACKAGE_CATALOG_SHEET_HEADERS], ...dataRows];
}

export function parseSheetRowsToSummary(values: unknown): ParsedSheetTable {
  if (!Array.isArray(values) || values.length === 0) {
    return { headers: [], rows: [], totalRows: 0 };
  }

  const normalized = values.map((row) =>
    Array.isArray(row) ? row.map((cell) => String(cell ?? '')) : [String(row ?? '')]
  );

  const rawHeaders = normalized[0] ?? [];
  const maxWidth = normalized.reduce((max, r) => Math.max(max, r.length), rawHeaders.length);
  const headers = Array.from({ length: maxWidth }, (_, idx) => {
    const label = rawHeaders[idx]?.trim();
    return label ? label : `Col ${idx + 1}`;
  });

  const rows = normalized.slice(1).map((row) =>
    Array.from({ length: maxWidth }, (_, idx) => row[idx] ?? '')
  );

  return {
    headers,
    rows,
    totalRows: rows.length,
  };
}

export function buildCrmRecordsFromSheetRows(
  headers: string[],
  rows: string[][]
): AgentWorkforceExecutionRecord[] {
  const normalizedHeaders = headers.map((h) => h.trim().toLowerCase());
  const colIndex = (...candidates: string[]): number => {
    for (const candidate of candidates) {
      const idx = normalizedHeaders.findIndex((h) => h.includes(candidate));
      if (idx !== -1) return idx;
    }
    return -1;
  };

  const refIdx = colIndex('ref', 'id');
  const guestIdx = colIndex('guest', 'name', 'client');
  const phoneIdx = colIndex('phone', 'whatsapp', 'contact');
  const emailIdx = colIndex('email');
  const pkgIdx = colIndex('package', 'safari', 'tour');
  const cityIdx = colIndex('departure', 'city', 'pickup');
  const dateIdx = colIndex('date');
  const travelersIdx = colIndex('traveler', 'pax', 'guest count');
  const totalIdx = colIndex('total', 'price', 'amount');
  const notesIdx = colIndex('note', 'summary', 'remark');

  const records: AgentWorkforceExecutionRecord[] = [];
  rows.forEach((row, index) => {
    const guestName = (guestIdx >= 0 ? row[guestIdx] : row[0] ?? '').trim();
    const pkgTitle = (pkgIdx >= 0 ? row[pkgIdx] : '').trim();
    if (!guestName && !pkgTitle) return;

    const matchedPkg =
      TOUR_PACKAGES.find(
        (p) =>
          p.id.toLowerCase() === pkgTitle.toLowerCase() ||
          p.title.toLowerCase() === pkgTitle.toLowerCase() ||
          p.appsScriptKey.toLowerCase() === pkgTitle.toLowerCase()
      ) ?? TOUR_PACKAGES[0];

    const parsedTravelers = Math.max(
      1,
      Math.min(20, Number.parseInt(travelersIdx >= 0 ? row[travelersIdx] : '2', 10) || 2)
    );
    const parsedTotal = Math.max(
      0,
      Number.parseFloat(
        (totalIdx >= 0 ? row[totalIdx] : String(matchedPkg.priceUsd * parsedTravelers))
          .replace(/[^0-9.]/g, '')
      ) || matchedPkg.priceUsd * parsedTravelers
    );
    const travelDate =
      (dateIdx >= 0 ? row[dateIdx] : '').trim() || '2026-12-20';
    const ref =
      (refIdx >= 0 ? row[refIdx] : '').trim() || `SHEET-${Date.now()}-${index + 1}`;
    const contact = (phoneIdx >= 0 ? row[phoneIdx] : '').trim() || 'Google Sheets Import';
    const email = (emailIdx >= 0 ? row[emailIdx] : '').trim() || 'imported@cradleandtrailstours.com';
    const departureCity = (cityIdx >= 0 ? row[cityIdx] : '').trim() || 'Mombasa / Nairobi';
    const notes = (notesIdx >= 0 ? row[notesIdx] : '').trim() || 'Imported from Google Sheets';

    records.push({
      id: `sheet-import-${ref.replace(/[^a-zA-Z0-9-_]/g, '')}-${index}`,
      role: 'booking-followup',
      agentName: 'Zuri',
      kind: 'crm_log',
      title: `${guestName || 'Safari Guest'} · ${pkgTitle || matchedPkg.title}`,
      summary: `${parsedTravelers} guests · ${travelDate} · Imported from Google Sheets`,
      channel: 'Google Sheets Sync',
      createdAt: new Date().toISOString(),
      crmRecord: {
        ref,
        guestName: guestName || 'Safari Guest',
        contact,
        email,
        packageId: matchedPkg.id,
        packageTitle: pkgTitle || matchedPkg.title,
        appsScriptPackageKey: matchedPkg.appsScriptKey,
        travelDate,
        travelers: parsedTravelers,
        roomPreference: 'shared',
        totalUsd: Math.round(parsedTotal),
        depositUsd: Math.round(parsedTotal * 0.3),
        stage: 'new_lead',
        departureCity,
        budgetLevel: 'mid-range',
        notes,
      },
    });
  });

  return records;
}

export class GoogleWorkspaceApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'GoogleWorkspaceApiError';
    this.status = status;
  }
}

async function parseGoogleResponse<T>(res: Response): Promise<T> {
  const payload = (await res.json().catch(() => null)) as
    | { error?: { message?: string; status?: string } }
    | null;
  if (!res.ok) {
    const detail =
      payload?.error?.message ?? `Google API request failed with HTTP ${res.status}.`;
    throw new GoogleWorkspaceApiError(detail, res.status);
  }
  return payload as T;
}

export async function listUserSpreadsheets(
  accessToken: string,
  searchQuery = ''
): Promise<DriveSpreadsheetFile[]> {
  const url = buildDriveSpreadsheetsListUrl(searchQuery);
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await parseGoogleResponse<{ files?: DriveSpreadsheetFile[] }>(res);
  return Array.isArray(data.files) ? data.files : [];
}

export async function fetchSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMetadata> {
  const cleanId = sanitizeSpreadsheetIdInput(spreadsheetId);
  if (!cleanId) {
    throw new GoogleWorkspaceApiError('Please provide a valid Spreadsheet ID or URL.', 400);
  }
  const params = new URLSearchParams({
    fields:
      'spreadsheetId,properties.title,spreadsheetUrl,sheets.properties(sheetId,title,gridProperties(rowCount,columnCount))',
  });
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cleanId)}?${params.toString()}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const raw = await parseGoogleResponse<{
    spreadsheetId?: string;
    properties?: { title?: string };
    spreadsheetUrl?: string;
    sheets?: Array<{
      properties?: {
        sheetId?: number;
        title?: string;
        gridProperties?: { rowCount?: number; columnCount?: number };
      };
    }>;
  }>(res);

  const sheets: SpreadsheetTabInfo[] = Array.isArray(raw.sheets)
    ? raw.sheets
        .map((s) => ({
          sheetId: s.properties?.sheetId ?? 0,
          title: s.properties?.title ?? 'Untitled',
          rowCount: s.properties?.gridProperties?.rowCount,
          columnCount: s.properties?.gridProperties?.columnCount,
        }))
        .filter((s) => s.title.length > 0)
    : [];

  return {
    spreadsheetId: raw.spreadsheetId ?? cleanId,
    title: raw.properties?.title ?? 'Untitled Spreadsheet',
    spreadsheetUrl: raw.spreadsheetUrl,
    sheets,
  };
}

export async function readSheetTabValues(
  accessToken: string,
  spreadsheetId: string,
  tabTitle: string,
  cellRange = 'A1:Z200'
): Promise<ParsedSheetTable> {
  const cleanId = sanitizeSpreadsheetIdInput(spreadsheetId);
  const range = encodeSheetRange(tabTitle, cellRange);
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cleanId)}/values/${encodeURIComponent(range)}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await parseGoogleResponse<{ values?: unknown }>(res);
  return parseSheetRowsToSummary(data.values);
}

export async function createSafariCrmSpreadsheet(
  accessToken: string,
  title = 'Cradle & Trails Tours — Safari CRM & Rates'
): Promise<SpreadsheetMetadata> {
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        { properties: { title: 'Cradle & Trails Leads' } },
        { properties: { title: 'Safari Packages' } },
      ],
    }),
  });
  const created = await parseGoogleResponse<{
    spreadsheetId?: string;
    properties?: { title?: string };
    spreadsheetUrl?: string;
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  }>(createRes);

  const spreadsheetId = created.spreadsheetId;
  if (!spreadsheetId) {
    throw new GoogleWorkspaceApiError('Spreadsheet creation did not return an ID.', 500);
  }

  await overwriteSheetTabValues(
    accessToken,
    spreadsheetId,
    'Cradle & Trails Leads',
    [[...CRM_SHEET_HEADERS]]
  );
  await overwriteSheetTabValues(
    accessToken,
    spreadsheetId,
    'Safari Packages',
    formatPackagesToSheetRows(TOUR_PACKAGES, true)
  );

  return fetchSpreadsheetMetadata(accessToken, spreadsheetId);
}

export async function appendRowsToSheetTab(
  accessToken: string,
  spreadsheetId: string,
  tabTitle: string,
  rows: string[][]
): Promise<{ updatedRows: number }> {
  const cleanId = sanitizeSpreadsheetIdInput(spreadsheetId);
  const range = encodeSheetRange(tabTitle, 'A1');
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cleanId)}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rows }),
    }
  );
  const data = await parseGoogleResponse<{
    updates?: { updatedRows?: number };
  }>(res);
  return { updatedRows: data.updates?.updatedRows ?? rows.length };
}

export async function overwriteSheetTabValues(
  accessToken: string,
  spreadsheetId: string,
  tabTitle: string,
  rows: string[][]
): Promise<{ updatedRows: number }> {
  const cleanId = sanitizeSpreadsheetIdInput(spreadsheetId);
  const clearRange = encodeSheetRange(tabTitle, 'A1:Z1000');
  const clearRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cleanId)}/values/${encodeURIComponent(clearRange)}:clear`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  await parseGoogleResponse<unknown>(clearRes);

  const writeRange = encodeSheetRange(tabTitle, 'A1');
  const writeRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cleanId)}/values/${encodeURIComponent(writeRange)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rows }),
    }
  );
  const data = await parseGoogleResponse<{ updatedRows?: number }>(writeRes);
  return { updatedRows: data.updatedRows ?? rows.length };
}

export interface ExportBookingLeadsResult {
  spreadsheetId: string;
  tabTitle: string;
  exportedCount: number;
  skippedDuplicateCount: number;
  exportedRefs: string[];
  wroteHeaderRow: boolean;
}

export function resolvePreferredLeadsTab(sheets: SpreadsheetTabInfo[]): string {
  if (!Array.isArray(sheets) || sheets.length === 0) return '';
  const exactLeads = sheets.find(
    (s) => s.title.trim().toLowerCase() === 'cradle & trails leads'
  );
  if (exactLeads) return exactLeads.title;
  const leadsMatch = sheets.find((s) => /lead|crm/i.test(s.title));
  if (leadsMatch) return leadsMatch.title;
  return sheets[0].title;
}

export function extractExistingLeadRefs(table: ParsedSheetTable | null | undefined): Set<string> {
  const refs = new Set<string>();
  if (!table || table.headers.length === 0 || table.rows.length === 0) {
    return refs;
  }
  const normalizedHeaders = table.headers.map((h) => h.trim().toLowerCase());
  let refCol = normalizedHeaders.findIndex((h) => h === 'ref' || h === 'reference');
  if (refCol === -1) {
    refCol = normalizedHeaders.findIndex((h) => h.includes('ref') || h === 'id');
  }
  if (refCol === -1) return refs;

  for (const row of table.rows) {
    const val = (row[refCol] ?? '').trim().toUpperCase();
    if (val) {
      refs.add(val);
    }
  }
  return refs;
}

export function isBookingLeadRecord(record: AgentWorkforceExecutionRecord): boolean {
  return Boolean(record.crmRecord) || record.kind === 'crm_log' || record.kind === 'lead_followup';
}

export function mergeBookingLeadsWithHistory(
  records: AgentWorkforceExecutionRecord[],
  bookingHistory: BookingHistoryEntry[] = [],
  currency: CurrencyCode = 'USD'
): AgentWorkforceExecutionRecord[] {
  const leads: AgentWorkforceExecutionRecord[] = [];
  const seenRefs = new Set<string>();

  for (const rec of records) {
    if (!isBookingLeadRecord(rec)) continue;
    const refKey = (rec.crmRecord?.ref ?? rec.id).trim().toUpperCase();
    if (!refKey || seenRefs.has(refKey)) continue;
    seenRefs.add(refKey);
    leads.push(rec);
  }

  for (const entry of bookingHistory) {
    const refKey = entry.referenceId.trim().toUpperCase();
    if (!refKey || seenRefs.has(refKey)) continue;
    seenRefs.add(refKey);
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
    leads.push({
      ...derived,
      createdAt: entry.createdAtIso || derived.createdAt,
    });
  }

  return leads.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function filterNewBookingLeads(
  records: AgentWorkforceExecutionRecord[],
  existingRefs: Set<string>
): AgentWorkforceExecutionRecord[] {
  const newLeads: AgentWorkforceExecutionRecord[] = [];
  const batchSeen = new Set<string>();

  for (const rec of records) {
    if (!isBookingLeadRecord(rec)) continue;
    const refKey = (rec.crmRecord?.ref ?? rec.id).trim().toUpperCase();
    if (!refKey || existingRefs.has(refKey) || batchSeen.has(refKey)) continue;
    batchSeen.add(refKey);
    newLeads.push(rec);
  }

  return newLeads;
}

export async function exportNewBookingLeadsToGoogleSheet(params: {
  accessToken: string;
  spreadsheetId: string;
  tabTitle?: string;
  records: AgentWorkforceExecutionRecord[];
}): Promise<ExportBookingLeadsResult> {
  const cleanId = sanitizeSpreadsheetIdInput(params.spreadsheetId);
  if (!cleanId) {
    throw new GoogleWorkspaceApiError('Please provide a valid Spreadsheet ID or URL.', 400);
  }

  const eligibleLeads = filterNewBookingLeads(params.records, new Set<string>());
  let targetTab = params.tabTitle?.trim() || '';
  if (!targetTab) {
    const metadata = await fetchSpreadsheetMetadata(params.accessToken, cleanId);
    targetTab = resolvePreferredLeadsTab(metadata.sheets);
  }
  if (!targetTab) {
    throw new GoogleWorkspaceApiError(
      'This Google Spreadsheet has no accessible sheet tabs.',
      400
    );
  }

  const currentTable = await readSheetTabValues(params.accessToken, cleanId, targetTab);
  const existingRefs = extractExistingLeadRefs(currentTable);
  const newLeads = filterNewBookingLeads(eligibleLeads, existingRefs);
  const skippedDuplicateCount = eligibleLeads.length - newLeads.length;

  if (newLeads.length === 0) {
    return {
      spreadsheetId: cleanId,
      tabTitle: targetTab,
      exportedCount: 0,
      skippedDuplicateCount,
      exportedRefs: [],
      wroteHeaderRow: false,
    };
  }

  const needsHeaderRow = currentTable.headers.length === 0;
  const rowsToAppend = formatRecordsToSheetRows(newLeads, needsHeaderRow);
  await appendRowsToSheetTab(params.accessToken, cleanId, targetTab, rowsToAppend);

  return {
    spreadsheetId: cleanId,
    tabTitle: targetTab,
    exportedCount: newLeads.length,
    skippedDuplicateCount,
    exportedRefs: newLeads.map((rec) => rec.crmRecord?.ref ?? rec.id),
    wroteHeaderRow: needsHeaderRow,
  };
}

function toBase64UrlUtf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function encodeGmailRawMessage(params: {
  toEmail: string;
  subject: string;
  body: string;
}): string {
  const cleanTo = params.toEmail.trim() || CONTACT_EMAIL;
  const cleanSubject = params.subject.replace(/[\r\n]+/g, ' ').trim();
  const mime = [
    `To: ${cleanTo}`,
    `Subject: ${cleanSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    params.body,
  ].join('\r\n');
  return toBase64UrlUtf8(mime);
}

export function buildSalesLeadDigestEmail(params: {
  leads: AgentWorkforceExecutionRecord[];
  spreadsheetTitle?: string;
  spreadsheetUrl?: string;
}): { subject: string; body: string } {
  const count = params.leads.length;
  const subject = `Cradle & Trails Tours — ${count} New Booking Lead${count === 1 ? '' : 's'} Synced to Google Sheets`;
  const lines = [
    `Jambo Sales Team,`,
    '',
    `${count} safari booking lead${count === 1 ? ' has' : 's have'} been exported to Google Sheets${
      params.spreadsheetTitle ? ` (${params.spreadsheetTitle})` : ''
    }:`,
    '',
    ...params.leads.map((rec, idx) => {
      const crm = rec.crmRecord;
      if (crm) {
        return `${idx + 1}. [${crm.ref}] ${crm.guestName} · ${crm.packageTitle} · ${crm.travelers} guests · ${crm.travelDate} · $${crm.totalUsd} USD (Deposit $${crm.depositUsd}) · ${crm.contact} / ${crm.email}`;
      }
      return `${idx + 1}. [${rec.id}] ${rec.title} — ${rec.summary}`;
    }),
    '',
    params.spreadsheetUrl ? `Open Google Sheet: ${params.spreadsheetUrl}` : '',
    '— Cradle and Trails Tours Ltd · Mombasa Operations Desk',
  ].filter((line) => line !== undefined);

  return { subject, body: lines.join('\n') };
}

export async function sendSalesLeadDigestViaGmail(params: {
  accessToken: string;
  toEmail?: string;
  subject: string;
  body: string;
}): Promise<{ id: string; threadId?: string }> {
  const raw = encodeGmailRawMessage({
    toEmail: params.toEmail ?? CONTACT_EMAIL,
    subject: params.subject,
    body: params.body,
  });

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });

  const data = await parseGoogleResponse<{ id?: string; threadId?: string }>(res);
  return {
    id: data.id ?? 'sent',
    threadId: data.threadId,
  };
}

