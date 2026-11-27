import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  DESTINATIONS,
  ESSENTIAL_REQUIREMENTS,
  FAQS,
  TOUR_PACKAGES,
  WHATSAPP_NUMBER,
} from '../data/tours.ts';
import type {
  AgentBudgetLevel,
  AgentCrmRecordPayload,
  AgentCrmStage,
  AgentDispatchStatus,
  AgentIcsDispatchPayload,
  AgentWorkforceExecutionRecord,
  AgentWorkforceRole,
} from '../server/safariAgentTypes.ts';
import { formatCurrency, type CurrencyCode } from './currency.ts';
import { generateBookingRef, type RoomPreference } from './travelLogic.ts';

export const WORKFORCE_LOG_STORAGE_KEY = 'cradle_trails_workforce_log_v1';

export const CRM_STAGE_ORDER: AgentCrmStage[] = [
  'new_lead',
  'quote_sent',
  'deposit_pending',
  'confirmed_dispatch',
  'completed',
];

export const DISPATCH_STATUS_ORDER: AgentDispatchStatus[] = [
  'scheduled',
  'en_route',
  'picked_up',
  'completed',
];

export const DISPATCH_PICKUP_HUBS = [
  'Mombasa Moi Intl Airport (MBA)',
  'SGR Miritini Terminus (Mombasa)',
  'Nairobi JKIA Terminal 1A (NBO)',
  'Wilson Airport (WIL) / Nairobi Hotel',
  'Ukunda Airstrip (UKA) / Diani Beach',
  'Isebania Border (Kenya–Tanzania)',
  'Namanga Border (Kenya–Tanzania)',
] as const;

export const DISPATCH_VEHICLE_OPTIONS = [
  '4x4 Safari Land Cruiser (Pop-Up Roof)',
  '4x4 Extended Land Cruiser (7-Seater)',
  'Tour Van 4WD (Pop-Up Roof)',
  'Executive Airport / SGR Transfer Van',
] as const;

export const OFFICIAL_AGENT_SYSTEM_PROMPT = `You are the friendly 24/7 travel assistant for Cradle & Trails Tours in Kenya. Help travelers explore our safaris (Maasai Mara, Amboseli, Nakuru), Kilimanjaro treks, Nairobi/Mombasa city tours, Zanzibar beach packages, and airport transfers. Always ask for: (1) travel dates, (2) number of adults/children, (3) departure city, and (4) budget level (budget, mid-range, luxury). Once collected, give a helpful itinerary outline and tell them a human tour specialist will send an official customized quote via WhatsApp or email shortly. Strictly stick to published Cradle & Trails pricing and routes—never make up prices or unverified routes.`;

export function buildAgentKnowledgeBaseDocument(): string {
  const packagesList = TOUR_PACKAGES.map(
    (pkg) =>
      `- **${pkg.title}** (${pkg.durationLabel} · ${pkg.regionLabel}): From $${pkg.priceUsd} USD per guest (+$${pkg.privateUpgradePerGuestUsd} private upgrade). Summary: ${pkg.summary}\n  - Included: ${pkg.included.join('; ')}`
  ).join('\n');

  const destinationsList = DESTINATIONS.map(
    (dest) =>
      `- **${dest.name}** (${dest.category} · ${dest.startingPriceLabel}): ${dest.description}`
  ).join('\n');

  const faqList = FAQS.map(
    (faq) => `- **Q: ${faq.question}**\n  A: ${faq.answer}`
  ).join('\n');

  const requirementsList = ESSENTIAL_REQUIREMENTS.map(
    (req) => `- **${req.title}** (${req.timingLabel}): ${req.summary}`
  ).join('\n');

  return [
    '# Cradle and Trails Tours — Verified AI Agent Knowledge Base',
    '',
    `Website: cradletrailstours.com · Email: ${CONTACT_EMAIL} · Company WhatsApp: +${WHATSAPP_NUMBER} (${CONTACT_PHONE_DISPLAY}) · Headquarters: Mombasa, Kenya`,
    '',
    '## Grounding Rule',
    '- Never invent or guess prices, lodge names, flight schedules, or unverified routes.',
    '- When a guest asks for a custom route not listed with a published rate below (such as Kilimanjaro treks, custom Nairobi/Mombasa city excursions, Lake Nakuru add-ons, or Zanzibar 4-Day tailored beach extensions), provide a helpful itinerary outline and tell them a Cradle and Trails Tours specialist will send an official customized quote via WhatsApp or email shortly.',
    '',
    '## Core Packages & Starting Prices',
    '- **3-Day Maasai Mara Group Safari**: From $350 USD / KES 45,000 per person (benchmark group joining option; private 4x4 upgrades quoted by specialist)',
    '- **Wasini Island Dolphin & Dhow Tour**: From KES 14,000 (~$110 USD) per guest (included inside Coastal Explorer 4-Day package at $480 USD)',
    '- **Zanzibar 4-Day Beach Extension**: Available as a custom post-safari coastal extension (custom rate confirmed by human specialist based on flight & resort tier)',
    '- **Mombasa / Nairobi Airport & SGR Transfers**: Coordinated daily from JKIA, Wilson Airport, Mombasa Moi International Airport, SGR Miritini Terminus, and Ukunda/Diani airstrips',
    packagesList,
    '',
    '## Key Destinations Covered',
    destinationsList,
    '',
    '## Standard Inclusions & Exclusions',
    '- **Included**: 4x4 safari Land Cruiser or pop-top tour van transport, licensed KPSGA driver-guide, national park/reserve conservation fees, accommodation per selected tier (budget, mid-range, or luxury), meals as specified per lodge/camp, and bottled drinking water on game drives.',
    '- **Excluded (unless stated)**: International flights, Kenya eTA ($30) / Tanzania e-Visa ($50–$100), Yellow Fever certificates, comprehensive travel & AMREF evacuation insurance, optional hot-air balloon safaris or village visits, tips, and personal drinks.',
    '',
    '## Essential Travel FAQs (Seasons, Visas, Deposit & Cancellation)',
    '- **Best Seasons to Visit**: Peak dry game viewing runs June–October (Great Migration Mara River crossings Jul–Oct) and December–March (clear Kilimanjaro views, calving in southern Serengeti Jan–Feb, warm coastal beach weather).',
    faqList,
    '',
    '## Border & Packing Requirements',
    requirementsList,
    '',
  ].join('\n');
}

export function downloadAgentKnowledgeBaseMd(
  filename = 'cradle-trails-knowledge-base.md'
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const markdown = buildAgentKnowledgeBaseDocument();
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildOwnerLeadAlertLinks(record: AgentWorkforceExecutionRecord): {
  whatsappUrl: string;
  mailtoUrl: string;
} {
  const crm = record.crmRecord;
  const guest = crm?.guestName ?? record.icsDispatch?.guestName ?? 'Website Traveler';
  const contact = crm?.contact ?? 'Pending';
  const email = crm?.email ?? 'Pending';
  const pkgTitle = crm?.packageTitle ?? record.title;
  const dateStr = crm?.travelDate ?? record.icsDispatch?.dateStr ?? 'Flexible';
  const travelers = crm?.travelers ?? record.icsDispatch?.travelers ?? 2;
  const departureCity = crm?.departureCity || record.icsDispatch?.location || 'TBD';
  const budgetLevel = crm?.budgetLevel || 'mid-range';
  const summaryLine = crm
    ? `Estimated Total: $${crm.totalUsd} USD (30% Deposit: $${crm.depositUsd} USD) · Ref: ${crm.ref}`
    : record.summary;

  const alertBody = [
    `New Cradle & Trails Lead Alert`,
    `Guest: ${guest}`,
    `WhatsApp / Phone: ${contact}`,
    `Email: ${email}`,
    `Package / Route: ${pkgTitle}`,
    `Travel Date: ${dateStr}`,
    `Travelers: ${travelers}`,
    `Departure / Pickup: ${departureCity}`,
    `Budget Level: ${budgetLevel}`,
    summaryLine,
    crm?.notes ? `Notes: ${crm.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const subject = `[Cradle & Trails Lead] ${guest} · ${pkgTitle} (${dateStr})`;
  return {
    whatsappUrl: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(alertBody)}`,
    mailtoUrl: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(alertBody)}`,
  };
}

export interface WorkforceAgentMeta {
  role: AgentWorkforceRole;
  orderLabel: string;
  agentName: string;
  channelLabel: string;
}

export const AGENT_WORKFORCE_ROSTER: WorkforceAgentMeta[] = [
  {
    role: 'inquiry-quote',
    orderLabel: '01',
    agentName: 'Mara',
    channelLabel: 'Website & WhatsApp',
  },
  {
    role: 'booking-followup',
    orderLabel: '02',
    agentName: 'Zuri',
    channelLabel: 'Quotes, CRM & Arrivals',
  },
  {
    role: 'ops-dispatch',
    orderLabel: '03',
    agentName: 'Juma',
    channelLabel: '4x4 Dispatch & Calendar',
  },
  {
    role: 'marketing-content',
    orderLabel: '04',
    agentName: 'Amani',
    channelLabel: 'GBP, Instagram & Blog',
  },
];

export function resolveAgentWorkforceRole(raw: unknown): AgentWorkforceRole {
  if (
    raw === 'inquiry-quote' ||
    raw === 'booking-followup' ||
    raw === 'ops-dispatch' ||
    raw === 'marketing-content'
  ) {
    return raw;
  }
  return 'inquiry-quote';
}

export function resolveCrmStage(raw: unknown): AgentCrmStage {
  if (
    raw === 'new_lead' ||
    raw === 'quote_sent' ||
    raw === 'deposit_pending' ||
    raw === 'confirmed_dispatch' ||
    raw === 'completed' ||
    raw === 'campaign_ready'
  ) {
    return raw;
  }
  return 'quote_sent';
}

export function resolveDispatchStatus(raw: unknown): AgentDispatchStatus {
  if (
    raw === 'scheduled' ||
    raw === 'en_route' ||
    raw === 'picked_up' ||
    raw === 'completed'
  ) {
    return raw;
  }
  return 'scheduled';
}

export function getAgentNameForRole(role: AgentWorkforceRole): string {
  return AGENT_WORKFORCE_ROSTER.find((a) => a.role === role)?.agentName ?? 'Mara';
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildWorkforceIcsContent(payload: AgentIcsDispatchPayload): string {
  const cleanDate = /^\d{4}-\d{2}-\d{2}$/.test(payload.dateStr.trim())
    ? payload.dateStr.trim()
    : '2026-12-20';
  const [y, m, d] = cleanDate.split('-');
  const cleanTime = /^(\d{2}):(\d{2})$/.exec(payload.pickupTime.trim());
  const hour = cleanTime ? Number(cleanTime[1]) : 7;
  const minute = cleanTime ? Number(cleanTime[2]) : 30;

  const startLocal = `${y}${m}${d}T${String(hour).padStart(2, '0')}${String(
    minute
  ).padStart(2, '0')}00`;
  const endHour = (hour + 2) % 24;
  const endLocal = `${y}${m}${d}T${String(endHour).padStart(2, '0')}${String(
    minute
  ).padStart(2, '0')}00`;
  const uid = `cradle-dispatch-${cleanDate}-${Math.abs(
    payload.title.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)
  )}@cradleandtrails.com`;

  const vehicleInfo = payload.vehicleType ? `\nVehicle: ${payload.vehicleType}` : '';
  const flightInfo = payload.flightRef ? `\nFlight / Train: ${payload.flightRef}` : '';
  const descriptionFull = `${payload.description}\nAssigned Driver/Guide: ${payload.driverOrGuide}${vehicleInfo}${flightInfo}`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Cradle and Trails Tours//Agentic Workforce Dispatch//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${y}${m}${d}T060000Z`,
    `DTSTART:${startLocal}`,
    `DTEND:${endLocal}`,
    `SUMMARY:${escapeIcsText(payload.title)}`,
    `LOCATION:${escapeIcsText(payload.location)}`,
    `DESCRIPTION:${escapeIcsText(descriptionFull)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadIcsEvent(
  payload: AgentIcsDispatchPayload,
  filename = 'cradle-trails-safari-dispatch.ics'
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const icsText = buildWorkforceIcsContent(payload);
  const blob = new Blob([icsText], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCsvCell(value: string | number): string {
  const text = String(value ?? '');
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function buildWorkforceCrmCsv(
  records: AgentWorkforceExecutionRecord[]
): string {
  const headers = [
    'Ref',
    'CreatedAt',
    'Agent',
    'Role',
    'Stage',
    'GuestName',
    'Contact',
    'Email',
    'Package',
    'TravelDate',
    'Travelers',
    'RoomPreference',
    'TotalUSD',
    'Deposit30USD',
    'Channel',
    'DepartureCity',
    'BudgetLevel',
    'Notes',
    'DispatchStatus',
    'PickupLocation',
    'PickupTime',
    'DriverGuide',
    'Vehicle',
    'FlightRef',
  ];

  const rows = records.map((rec) => {
    const crm = rec.crmRecord;
    const ics = rec.icsDispatch;
    return [
      crm?.ref ?? rec.id,
      rec.createdAt,
      rec.agentName,
      rec.role,
      crm?.stage ?? rec.kind,
      crm?.guestName ?? ics?.guestName ?? 'Prospective Traveler',
      crm?.contact ?? '',
      crm?.email ?? '',
      crm?.appsScriptPackageKey ?? crm?.packageTitle ?? rec.title,
      crm?.travelDate ?? ics?.dateStr ?? '',
      crm?.travelers ?? ics?.travelers ?? '',
      crm?.roomPreference ?? '',
      crm?.totalUsd ?? '',
      crm?.depositUsd ?? '',
      rec.channel,
      crm?.departureCity ?? '',
      crm?.budgetLevel ?? '',
      crm?.notes ?? rec.summary,
      ics?.dispatchStatus ?? '',
      ics?.location ?? '',
      ics?.pickupTime ?? '',
      ics?.driverOrGuide ?? '',
      ics?.vehicleType ?? '',
      ics?.flightRef ?? '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export function downloadWorkforceCrmCsv(
  records: AgentWorkforceExecutionRecord[],
  filename = 'cradle-trails-workforce-crm.csv'
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const csv = buildWorkforceCrmCsv(records);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function sanitizeWorkforceLog(
  raw: unknown
): AgentWorkforceExecutionRecord[] {
  if (!Array.isArray(raw)) return [];
  const validKinds = new Set([
    'quote',
    'lead_followup',
    'ops_dispatch',
    'crm_log',
    'marketing_draft',
  ]);
  const results: AgentWorkforceExecutionRecord[] = [];
  for (const item of raw.slice(0, 60)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.id !== 'string' ||
      typeof obj.title !== 'string' ||
      typeof obj.summary !== 'string'
    ) {
      continue;
    }
    const role = resolveAgentWorkforceRole(obj.role);
    const kind =
      typeof obj.kind === 'string' && validKinds.has(obj.kind)
        ? (obj.kind as AgentWorkforceExecutionRecord['kind'])
        : 'crm_log';

    let crmRecord: AgentCrmRecordPayload | undefined;
    if (obj.crmRecord && typeof obj.crmRecord === 'object') {
      const rawCrm = obj.crmRecord as AgentCrmRecordPayload;
      crmRecord = {
        ...rawCrm,
        stage: resolveCrmStage(rawCrm.stage),
      };
    }

    let icsDispatch: AgentIcsDispatchPayload | undefined;
    if (obj.icsDispatch && typeof obj.icsDispatch === 'object') {
      const rawIcs = obj.icsDispatch as AgentIcsDispatchPayload;
      icsDispatch = {
        ...rawIcs,
        ...(rawIcs.dispatchStatus
          ? { dispatchStatus: resolveDispatchStatus(rawIcs.dispatchStatus) }
          : { dispatchStatus: 'scheduled' }),
      };
    }

    results.push({
      id: obj.id,
      role,
      agentName:
        typeof obj.agentName === 'string' && obj.agentName.trim()
          ? obj.agentName.trim()
          : getAgentNameForRole(role),
      kind,
      title: obj.title.trim(),
      summary: obj.summary.trim(),
      channel:
        typeof obj.channel === 'string' && obj.channel.trim()
          ? obj.channel.trim()
          : 'Website Desk',
      createdAt:
        typeof obj.createdAt === 'string' && obj.createdAt.trim()
          ? obj.createdAt.trim()
          : new Date().toISOString(),
      ...(typeof obj.updatedAt === 'string' && obj.updatedAt.trim()
        ? { updatedAt: obj.updatedAt.trim() }
        : {}),
      ...(typeof obj.whatsappText === 'string'
        ? { whatsappText: obj.whatsappText }
        : {}),
      ...(typeof obj.draftText === 'string' ? { draftText: obj.draftText } : {}),
      ...(crmRecord ? { crmRecord } : {}),
      ...(icsDispatch ? { icsDispatch } : {}),
    });
  }
  return results;
}

export type WorkforceFilterCategory = 'all' | 'crm' | 'dispatch' | 'marketing';

export interface WorkforceFilterCriteria {
  category: WorkforceFilterCategory;
  stage: 'all' | AgentCrmStage;
  query: string;
}

export interface WorkforceDeskMetrics {
  totalCount: number;
  crmCount: number;
  dispatchCount: number;
  marketingCount: number;
  pipelineUsd: number;
  depositExpectedUsd: number;
  confirmedDispatchesCount: number;
}

export function isCrmExecutionRecord(
  record: AgentWorkforceExecutionRecord
): boolean {
  return (
    Boolean(record.crmRecord) ||
    record.kind === 'crm_log' ||
    record.kind === 'lead_followup' ||
    record.kind === 'quote'
  );
}

export function isDispatchExecutionRecord(
  record: AgentWorkforceExecutionRecord
): boolean {
  return Boolean(record.icsDispatch) || record.kind === 'ops_dispatch';
}

export function filterWorkforceRecords(
  records: AgentWorkforceExecutionRecord[],
  criteria: WorkforceFilterCriteria
): AgentWorkforceExecutionRecord[] {
  const q = criteria.query.trim().toLowerCase();

  return records.filter((rec) => {
    if (criteria.category === 'crm' && !isCrmExecutionRecord(rec)) {
      return false;
    }
    if (criteria.category === 'dispatch' && !isDispatchExecutionRecord(rec)) {
      return false;
    }
    if (criteria.category === 'marketing' && rec.kind !== 'marketing_draft') {
      return false;
    }

    if (criteria.stage !== 'all') {
      if (!rec.crmRecord || rec.crmRecord.stage !== criteria.stage) {
        return false;
      }
    }

    if (q.length > 0) {
      const hay = [
        rec.id,
        rec.title,
        rec.summary,
        rec.agentName,
        rec.channel,
        rec.crmRecord?.ref ?? '',
        rec.crmRecord?.guestName ?? '',
        rec.crmRecord?.contact ?? '',
        rec.crmRecord?.email ?? '',
        rec.crmRecord?.packageTitle ?? '',
        rec.crmRecord?.departureCity ?? '',
        rec.crmRecord?.notes ?? '',
        rec.icsDispatch?.guestName ?? '',
        rec.icsDispatch?.location ?? '',
        rec.icsDispatch?.driverOrGuide ?? '',
        rec.icsDispatch?.vehicleType ?? '',
        rec.icsDispatch?.flightRef ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) {
        return false;
      }
    }

    return true;
  });
}

export function computeWorkforceMetrics(
  records: AgentWorkforceExecutionRecord[]
): WorkforceDeskMetrics {
  let crmCount = 0;
  let dispatchCount = 0;
  let marketingCount = 0;
  let pipelineUsd = 0;
  let depositExpectedUsd = 0;
  let confirmedDispatchesCount = 0;

  for (const rec of records) {
    if (isCrmExecutionRecord(rec)) {
      crmCount += 1;
      if (rec.crmRecord) {
        pipelineUsd += Math.max(0, Math.round(rec.crmRecord.totalUsd || 0));
        depositExpectedUsd += Math.max(
          0,
          Math.round(rec.crmRecord.depositUsd || 0)
        );
      }
    }
    if (isDispatchExecutionRecord(rec)) {
      dispatchCount += 1;
      const status = rec.icsDispatch?.dispatchStatus ?? 'scheduled';
      if (status === 'scheduled' || status === 'en_route' || status === 'picked_up') {
        confirmedDispatchesCount += 1;
      }
    }
    if (rec.kind === 'marketing_draft') {
      marketingCount += 1;
    }
  }

  return {
    totalCount: records.length,
    crmCount,
    dispatchCount,
    marketingCount,
    pipelineUsd,
    depositExpectedUsd,
    confirmedDispatchesCount,
  };
}

export function updateWorkforceRecordStage(
  records: AgentWorkforceExecutionRecord[],
  recordId: string,
  nextStage: AgentCrmStage
): AgentWorkforceExecutionRecord[] {
  const safeStage = resolveCrmStage(nextStage);
  const nowIso = new Date().toISOString();
  return records.map((rec) => {
    if (rec.id !== recordId || !rec.crmRecord) return rec;
    return {
      ...rec,
      updatedAt: nowIso,
      crmRecord: {
        ...rec.crmRecord,
        stage: safeStage,
      },
    };
  });
}

export function updateDispatchRecordStatus(
  records: AgentWorkforceExecutionRecord[],
  recordId: string,
  nextStatus: AgentDispatchStatus,
  patch?: Partial<
    Pick<
      AgentIcsDispatchPayload,
      'driverOrGuide' | 'location' | 'pickupTime' | 'vehicleType' | 'flightRef'
    >
  >
): AgentWorkforceExecutionRecord[] {
  const safeStatus = resolveDispatchStatus(nextStatus);
  const nowIso = new Date().toISOString();
  return records.map((rec) => {
    if (rec.id !== recordId || !rec.icsDispatch) return rec;
    const updatedIcs: AgentIcsDispatchPayload = {
      ...rec.icsDispatch,
      ...(patch ?? {}),
      dispatchStatus: safeStatus,
    };
    const statusLabel = safeStatus.replace('_', ' ');
    return {
      ...rec,
      updatedAt: nowIso,
      summary: `Pickup ${updatedIcs.pickupTime} EAT at ${updatedIcs.location} · Guide: ${updatedIcs.driverOrGuide}${
        updatedIcs.vehicleType ? ` · ${updatedIcs.vehicleType}` : ''
      } · Status: ${statusLabel}`,
      icsDispatch: updatedIcs,
    };
  });
}

export function removeWorkforceRecord(
  records: AgentWorkforceExecutionRecord[],
  recordId: string
): AgentWorkforceExecutionRecord[] {
  return records.filter((rec) => rec.id !== recordId);
}

export function upsertWorkforceRecords(
  existing: AgentWorkforceExecutionRecord[],
  incoming: AgentWorkforceExecutionRecord[]
): AgentWorkforceExecutionRecord[] {
  const byId = new Map<string, AgentWorkforceExecutionRecord>();
  for (const item of incoming) {
    byId.set(item.id, item);
  }
  for (const item of existing) {
    if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 60);
}

export function buildWorkforceQuickCrmLead(params: {
  guestName: string;
  contact: string;
  email: string;
  packageId: string;
  travelers: number;
  roomPreference: RoomPreference;
  travelDate: string;
  currency: CurrencyCode;
  departureCity?: string;
  budgetLevel?: AgentBudgetLevel;
  arrivalFlight?: string;
  promoCode?: string;
  stage?: AgentCrmStage;
  notes?: string;
}): AgentWorkforceExecutionRecord {
  const pkg =
    TOUR_PACKAGES.find((p) => p.id === params.packageId) ?? TOUR_PACKAGES[0];
  const travelers = Math.max(1, Math.min(20, Math.round(params.travelers || 2)));
  const cleanName = params.guestName.trim() || 'Safari Guest Inquiry';
  const cleanContact = params.contact.trim() || 'WhatsApp pending';
  const cleanEmail = params.email.trim() || 'pending@guest.inquiry';
  const cleanDeparture = params.departureCity?.trim() || 'Nairobi / Mombasa';
  const budgetLevel: AgentBudgetLevel =
    params.budgetLevel === 'budget' || params.budgetLevel === 'luxury'
      ? params.budgetLevel
      : 'mid-range';
  const stage = params.stage ? resolveCrmStage(params.stage) : 'quote_sent';
  const promoApplied = params.promoCode?.trim().toUpperCase() === 'CRADLE10';

  const baseUsd = pkg.priceUsd * travelers;
  const privateUsd =
    params.roomPreference === 'private'
      ? pkg.privateUpgradePerGuestUsd * travelers
      : 0;
  const preDiscount = baseUsd + privateUsd;
  const totalUsd = promoApplied
    ? Math.round(preDiscount * 0.9)
    : preDiscount;
  const depositUsd = Math.round(totalUsd * 0.3);
  const balanceUsd = totalUsd - depositUsd;

  const ref = generateBookingRef(pkg.id, cleanName, Date.now());
  const arrivalNote = params.arrivalFlight?.trim()
    ? `Arrival / Pickup: ${params.arrivalFlight.trim()}. `
    : '';
  const customNote = params.notes?.trim() ? ` ${params.notes.trim()}` : '';
  const budgetTag =
    budgetLevel === 'budget'
      ? 'Budget'
      : budgetLevel === 'luxury'
        ? 'Luxury'
        : 'Mid-Range';
  const notes = `${arrivalNote}Departure: ${cleanDeparture} · Tier: ${budgetTag} · ${
    params.roomPreference === 'private' ? 'Private Rooming' : 'Shared Twin'
  }${promoApplied ? ' · CRADLE10 (-10%)' : ''} · Balance due 7 days prior (${formatCurrency(
    balanceUsd,
    params.currency
  )}).${customNote}`;

  const whatsappText = `Jambo ${cleanName}! Here is your Cradle & Trails follow-up for ${pkg.title} (${travelers} travelers on ${params.travelDate} from ${cleanDeparture}, ${budgetTag} tier). Estimated total: ${formatCurrency(
    totalUsd,
    params.currency
  )} · 30% Deposit to lock lodges: ${formatCurrency(
    depositUsd,
    params.currency
  )} (Ref: ${ref}). Reply with passport expiry & flight arrival details so the Cradle and Trails Tours team can confirm airport pickup.`;

  return {
    id: `exec-${ref}-${Math.random().toString(36).slice(2, 6)}`,
    role: 'booking-followup',
    agentName: 'Zuri',
    kind: 'lead_followup',
    title: `Lead Follow-Up · ${cleanName} (${pkg.title})`,
    summary: `From ${cleanDeparture} · ${budgetTag} · Quote ${formatCurrency(
      totalUsd,
      params.currency
    )} · 30% deposit ${formatCurrency(depositUsd, params.currency)} · Ref ${ref}`,
    channel: 'WhatsApp + CRM Sheet',
    createdAt: new Date().toISOString(),
    whatsappText,
    crmRecord: {
      ref,
      stage,
      guestName: cleanName,
      contact: cleanContact,
      email: cleanEmail,
      packageId: pkg.id,
      packageTitle: pkg.title,
      appsScriptPackageKey: pkg.appsScriptKey,
      travelDate: params.travelDate,
      travelers,
      roomPreference: params.roomPreference,
      departureCity: cleanDeparture,
      budgetLevel,
      totalUsd,
      depositUsd,
      notes,
    },
  };
}

export function buildWorkforceQuickDispatch(params: {
  packageId: string;
  travelDate: string;
  travelers: number;
  pickupLocation: string;
  pickupTime: string;
  driverName: string;
  guestName?: string;
  vehicleType?: string;
  flightRef?: string;
  dispatchStatus?: AgentDispatchStatus;
  sourceLeadRef?: string;
}): AgentWorkforceExecutionRecord {
  const pkg =
    TOUR_PACKAGES.find((p) => p.id === params.packageId) ?? TOUR_PACKAGES[0];
  const travelers = Math.max(1, Math.min(20, Math.round(params.travelers || 2)));
  const pickupLocation =
    params.pickupLocation.trim() || 'Mombasa Moi Intl Airport / SGR Miritini';
  const pickupTime = /^\d{2}:\d{2}$/.test(params.pickupTime.trim())
    ? params.pickupTime.trim()
    : '07:30';
  const driverName =
    params.driverName.trim() || 'Senior KPSGA Driver-Guide (Assigned by Cradle and Trails Tours)';
  const guestLabel = params.guestName?.trim() || `${travelers} Safari Guests`;
  const vehicleType = params.vehicleType?.trim() || '4x4 Safari Land Cruiser (Pop-Up Roof)';
  const flightRef = params.flightRef?.trim() || '';
  const dispatchStatus = params.dispatchStatus
    ? resolveDispatchStatus(params.dispatchStatus)
    : 'scheduled';

  const flightNote = flightRef ? ` · Flight/Train: ${flightRef}` : '';
  const description = `${pkg.title} (${pkg.durationLabel}) · ${travelers} guests (${guestLabel}) · ${vehicleType}${flightNote} · 15 kg soft duffel check & park entry permits verified.`;
  const whatsappText = `Dispatch Brief (${params.travelDate} @ ${pickupTime} EAT): Pickup ${guestLabel} at ${pickupLocation} for ${pkg.title} (${vehicleType}${flightNote}). Assigned Guide: ${driverName}. Guest reminder: Carry passport, eTA/visa printout, and 15 kg soft duffel.`;

  return {
    id: `dispatch-${pkg.id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    role: 'ops-dispatch',
    agentName: 'Juma',
    kind: 'ops_dispatch',
    title: `4x4 Dispatch · ${pkg.title} (${params.travelDate})`,
    summary: `Pickup ${pickupTime} EAT at ${pickupLocation} · Guide: ${driverName} · ${vehicleType}${flightNote}`,
    channel: 'Calendar (.ics) + Driver WhatsApp',
    createdAt: new Date().toISOString(),
    whatsappText,
    icsDispatch: {
      title: `Safari Dispatch: ${pkg.title} (${guestLabel})`,
      dateStr: params.travelDate,
      pickupTime,
      location: pickupLocation,
      driverOrGuide: driverName,
      description,
      guestName: guestLabel,
      travelers,
      packageId: pkg.id,
      vehicleType,
      ...(flightRef ? { flightRef } : {}),
      dispatchStatus,
      ...(params.sourceLeadRef ? { sourceLeadRef: params.sourceLeadRef } : {}),
    },
  };
}

export function buildDispatchFromCrmLead(
  record: AgentWorkforceExecutionRecord,
  overrides?: {
    pickupLocation?: string;
    pickupTime?: string;
    driverName?: string;
    vehicleType?: string;
    flightRef?: string;
  }
): AgentWorkforceExecutionRecord {
  const crm = record.crmRecord;
  return buildWorkforceQuickDispatch({
    packageId: crm?.packageId ?? TOUR_PACKAGES[0].id,
    travelDate: crm?.travelDate ?? '2026-12-20',
    travelers: crm?.travelers ?? 2,
    pickupLocation:
      overrides?.pickupLocation?.trim() ||
      crm?.departureCity ||
      'Mombasa Moi Intl Airport (MBA)',
    pickupTime: overrides?.pickupTime?.trim() || '07:30',
    driverName:
      overrides?.driverName?.trim() ||
      'Senior KPSGA Driver-Guide · Cradle and Trails Tours',
    guestName: crm?.guestName,
    vehicleType: overrides?.vehicleType,
    flightRef: overrides?.flightRef,
    dispatchStatus: 'scheduled',
    sourceLeadRef: crm?.ref,
  });
}

export function buildCrmLeadFromBookingRecord(params: {
  referenceId: string;
  packageId: string;
  packageTitle: string;
  travelDate: string;
  travelers: number;
  totalUsd: number;
  guestName?: string;
  contact?: string;
  email?: string;
  roomPreference?: RoomPreference;
  source: 'booking_form' | 'checkout_modal';
  currency: CurrencyCode;
  notes?: string;
}): AgentWorkforceExecutionRecord {
  const pkg =
    TOUR_PACKAGES.find((p) => p.id === params.packageId) ?? TOUR_PACKAGES[0];
  const travelers = Math.max(1, Math.min(20, Math.round(params.travelers || 2)));
  const totalUsd = Math.max(0, Math.round(params.totalUsd));
  const depositUsd = Math.round(totalUsd * 0.3);
  const cleanName = params.guestName?.trim() || 'Safari Booking Guest';
  const cleanContact = params.contact?.trim() || 'Website Checkout';
  const cleanEmail = params.email?.trim() || 'pending@guest.inquiry';
  const roomPreference: RoomPreference =
    params.roomPreference === 'private' ? 'private' : 'shared';

  const crmRecord: AgentCrmRecordPayload = {
    ref: params.referenceId,
    stage: 'deposit_pending',
    guestName: cleanName,
    contact: cleanContact,
    email: cleanEmail,
    packageId: pkg.id,
    packageTitle: params.packageTitle || pkg.title,
    appsScriptPackageKey: pkg.appsScriptKey,
    travelDate: params.travelDate,
    travelers,
    roomPreference,
    departureCity: 'Nairobi / Mombasa Hub',
    budgetLevel: roomPreference === 'private' ? 'luxury' : 'mid-range',
    totalUsd,
    depositUsd,
    notes:
      params.notes?.trim() ||
      `Auto-logged from ${
        params.source === 'checkout_modal' ? 'Instant 30% Checkout' : 'Booking Form'
      } (${params.referenceId})`,
  };

  return {
    id: `booking-${params.referenceId}`,
    role: 'booking-followup',
    agentName: 'Zuri',
    kind: 'crm_log',
    title: `Booking Logged · ${cleanName} (${crmRecord.packageTitle})`,
    summary: `Ref ${params.referenceId} · ${travelers} guests on ${params.travelDate} · Total ${formatCurrency(
      totalUsd,
      params.currency
    )} (30% deposit ${formatCurrency(depositUsd, params.currency)})`,
    channel:
      params.source === 'checkout_modal'
        ? 'Instant Checkout -> CRM'
        : 'Booking Form -> CRM',
    createdAt: new Date().toISOString(),
    whatsappText: `Jambo ${cleanName}! Cradle & Trails Tours received your reservation ${params.referenceId} for ${crmRecord.packageTitle} (${travelers} travelers on ${params.travelDate}). 30% Deposit: ${formatCurrency(
      depositUsd,
      params.currency
    )}. Reply with flight arrival details for 4x4 driver dispatch.`,
    crmRecord,
  };
}

export function buildDispatchBriefText(
  record: AgentWorkforceExecutionRecord
): string {
  if (record.icsDispatch) {
    const ics = record.icsDispatch;
    return [
      'CRADLE AND TRAILS TOURS — 4x4 DISPATCH BRIEF',
      `Dispatch ID: ${record.id}`,
      `Date: ${ics.dateStr} · Pickup Time: ${ics.pickupTime} EAT`,
      `Package: ${ics.title}`,
      `Guest / Group: ${ics.guestName ?? `${ics.travelers ?? 2} Safari Guests`}`,
      `Pickup Point: ${ics.location}`,
      `Assigned Driver-Guide: ${ics.driverOrGuide}`,
      ics.vehicleType ? `Vehicle: ${ics.vehicleType}` : '',
      ics.flightRef ? `Flight / Train Ref: ${ics.flightRef}` : '',
      `Status: ${(ics.dispatchStatus ?? 'scheduled').toUpperCase()}`,
      `Ops Checklist: ${ics.description}`,
      `Desk Contact: +${WHATSAPP_NUMBER} · ${CONTACT_EMAIL}`,
    ]
      .filter(Boolean)
      .join('\n');
  }
  return record.draftText ?? record.whatsappText ?? `${record.title}\n${record.summary}`;
}
