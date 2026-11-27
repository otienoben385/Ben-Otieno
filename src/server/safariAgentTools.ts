import {
  BOOKED_DATES_BY_MONTH,
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  ESSENTIAL_REQUIREMENTS,
  INSTAGRAM_URL,
  SOCIAL_HANDLE,
  TOUR_PACKAGES,
  WHATSAPP_NUMBER,
} from '../data/tours.ts';
import {
  formatCurrency,
  resolveCurrencyCode,
  type CurrencyCode,
} from '../utils/currency.ts';
import type {
  AgentActionType,
  AgentChatMessage,
  AgentClientContext,
  AgentCrmRecordPayload,
  AgentIcsDispatchPayload,
  AgentLanguageCode,
  AgentRoomPreference,
  AgentUiAction,
  AgentWorkforceExecutionRecord,
  AgentWorkforceRole,
} from './safariAgentTypes.ts';

interface InlineAddOnSpec {
  id: string;
  region: 'kenya' | 'tanzania-zanzibar';
  activity: string;
  location: string;
  minPriceUsd: number;
  maxPriceUsd: number;
  notes: string;
}

const AGENT_ADD_ONS: InlineAddOnSpec[] = [
  {
    id: 'kenya-balloon-mara',
    region: 'kenya',
    activity: 'Sunrise Hot-Air Balloon Safari',
    location: 'Masai Mara',
    minPriceUsd: 480,
    maxPriceUsd: 550,
    notes: '1-hour flight, camp transfers, champagne bush breakfast, and reserve fee.',
  },
  {
    id: 'kenya-balloon-amboseli',
    region: 'kenya',
    activity: 'Sunrise Hot-Air Balloon Safari',
    location: 'Amboseli',
    minPriceUsd: 450,
    maxPriceUsd: 450,
    notes: 'Plains flight with Mt. Kilimanjaro views + bush breakfast.',
  },
  {
    id: 'kenya-maasai-village',
    region: 'kenya',
    activity: 'Maasai Village Cultural Visit',
    location: 'Masai Mara / Amboseli',
    minPriceUsd: 30,
    maxPriceUsd: 50,
    notes: 'Guided homestead tour paid directly to community elders.',
  },
  {
    id: 'kenya-nature-walk',
    region: 'kenya',
    activity: 'Guided Nature / Bush Walk',
    location: 'Lake Naivasha / Conservancies',
    minPriceUsd: 40,
    maxPriceUsd: 80,
    notes: 'Walking safari with an armed ranger or Crescent Island walk.',
  },
  {
    id: 'kenya-night-drive',
    region: 'kenya',
    activity: 'Night Game Drive',
    location: 'Mara Conservancies',
    minPriceUsd: 80,
    maxPriceUsd: 120,
    notes: 'Spotlighting drive inside private conservancies bordering Maasai Mara.',
  },
  {
    id: 'tz-balloon-serengeti',
    region: 'tanzania-zanzibar',
    activity: 'Sunrise Hot-Air Balloon Safari',
    location: 'Serengeti',
    minPriceUsd: 599,
    maxPriceUsd: 599,
    notes: '1-hour flight, lodge transfer, champagne breakfast, park fee, and VAT.',
  },
  {
    id: 'tz-balloon-tarangire',
    region: 'tanzania-zanzibar',
    activity: 'Sunrise Hot-Air Balloon Safari',
    location: 'Tarangire',
    minPriceUsd: 550,
    maxPriceUsd: 550,
    notes: 'Balloon flight over baobab landscapes and elephant herds.',
  },
  {
    id: 'tz-olduvai-gorge',
    region: 'tanzania-zanzibar',
    activity: 'Olduvai Gorge & Shifting Sands',
    location: 'Ngorongoro Area',
    minPriceUsd: 35,
    maxPriceUsd: 50,
    notes: 'Museum stopover between Ngorongoro Crater and Serengeti.',
  },
  {
    id: 'znz-spice-farm',
    region: 'tanzania-zanzibar',
    activity: 'Zanzibar Spice Farm Tour',
    location: 'Zanzibar',
    minPriceUsd: 25,
    maxPriceUsd: 45,
    notes: 'Half-day guided spice & tropical fruit tasting tour.',
  },
  {
    id: 'znz-prison-island',
    region: 'tanzania-zanzibar',
    activity: 'Prison Island (Changuu) & Snorkeling',
    location: 'Zanzibar (Stone Town)',
    minPriceUsd: 45,
    maxPriceUsd: 70,
    notes: 'Private boat transfer, giant tortoise sanctuary, and snorkel gear.',
  },
  {
    id: 'znz-stone-town',
    region: 'tanzania-zanzibar',
    activity: 'Stone Town Guided Walking Tour',
    location: 'Zanzibar',
    minPriceUsd: 25,
    maxPriceUsd: 40,
    notes: '2–3 hour historical walk covering Old Fort, House of Wonders & Darajani.',
  },
  {
    id: 'znz-safari-blue',
    region: 'tanzania-zanzibar',
    activity: 'Safari Blue (Full-Day Dhow Cruise)',
    location: 'Menai Bay, Zanzibar',
    minPriceUsd: 75,
    maxPriceUsd: 110,
    notes: 'Full-day sailing, sandbank stop, snorkeling, and seafood BBQ lunch.',
  },
];

interface InlineCircuitSpec {
  id:
    | 'classic-safari-beach'
    | 'coastal-kilimanjaro-loop'
    | 'big-five-gorillas'
    | 'grand-east-africa-loop';
  filterGroup: 'kenya-tanzania' | 'primate-extension';
  theme: string;
  countries: string;
  duration: string;
  midRangePriceUsd: number;
  luxuryPriceUsd: number;
  linkedPackageId: string;
  routeStops: string[];
  borderHandover: string;
  visaSummary: string;
}

const AGENT_CIRCUITS: InlineCircuitSpec[] = [
  {
    id: 'classic-safari-beach',
    filterGroup: 'kenya-tanzania',
    theme: 'Classic Bush & Beach Circuit',
    countries: 'Kenya + Tanzania',
    duration: '10–14 Days',
    midRangePriceUsd: 2650,
    luxuryPriceUsd: 4450,
    linkedPackageId: 'kenya-tanzania-combo',
    routeStops: ['Nairobi', 'Masai Mara', 'Serengeti', 'Ngorongoro Crater', 'Zanzibar'],
    borderHandover:
      'Coordinated Kenyan-to-Tanzanian 4x4 Land Cruiser handover at Isebania border with full customs assistance.',
    visaSummary:
      'Kenya eTA ($30) + Tanzania e-Visa ($50–$100); Yellow Fever certificate required overland.',
  },
  {
    id: 'coastal-kilimanjaro-loop',
    filterGroup: 'kenya-tanzania',
    theme: 'Coastal & Kilimanjaro Rail-Safari Loop',
    countries: 'Kenya + Tanzania',
    duration: '7–10 Days',
    midRangePriceUsd: 1850,
    luxuryPriceUsd: 3250,
    linkedPackageId: 'bush-beach-combo',
    routeStops: ['Mombasa / Diani', 'Tsavo West', 'Amboseli', 'Arusha / Kilimanjaro', 'Zanzibar'],
    borderHandover:
      'Seamless Namanga border transfer between Amboseli and Arusha/Kilimanjaro Airport.',
    visaSummary:
      'Kenya eTA + Tanzania e-Visa; Madaraka Express SGR link or flight from Ukunda/Mombasa.',
  },
  {
    id: 'big-five-gorillas',
    filterGroup: 'primate-extension',
    theme: 'Big Five & Mountain Gorilla Expedition',
    countries: 'Kenya + Uganda (or Rwanda)',
    duration: '9 Days / 8 Nights',
    midRangePriceUsd: 3450,
    luxuryPriceUsd: 5650,
    linkedPackageId: 'kenya-tanzania-combo',
    routeStops: ['Nairobi', 'Masai Mara', 'Entebbe', 'Bwindi Impenetrable Forest'],
    borderHandover:
      'Regional flight from Nairobi/Mara to Entebbe or Kigali plus private 4x4 primate transfer.',
    visaSummary:
      'East African Tourist Visa ($100 covers Kenya, Uganda & Rwanda) + gorilla trekking permit.',
  },
  {
    id: 'grand-east-africa-loop',
    filterGroup: 'primate-extension',
    theme: 'Grand East Africa Wildlife & Primate Loop',
    countries: 'Kenya + Tanzania + Uganda/Rwanda',
    duration: '14–21 Days',
    midRangePriceUsd: 4950,
    luxuryPriceUsd: 7850,
    linkedPackageId: 'kenya-tanzania-combo',
    routeStops: [
      'Nairobi',
      'Masai Mara',
      'Serengeti',
      'Ngorongoro',
      'Kigali / Volcanoes NP (or Bwindi)',
    ],
    borderHandover:
      'Isebania overland 4x4 handover plus Kilimanjaro-to-Kigali/Entebbe regional flight.',
    visaSummary:
      'East African Tourist Visa ($100) for Kenya/Uganda/Rwanda + separate Tanzania e-Visa ($50–$100).',
  },
];

function resolveAgentLanguage(raw: unknown): AgentLanguageCode {
  if (typeof raw !== 'string') return 'en';
  const norm = raw.trim().toLowerCase().split(/[-_]/)[0];
  if (norm === 'sw' || norm === 'fr' || norm === 'de' || norm === 'en') {
    return norm;
  }
  return 'en';
}

function resolveAgentRole(raw: unknown): AgentWorkforceRole {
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

function getAgentPersonaName(role: AgentWorkforceRole): string {
  switch (role) {
    case 'booking-followup':
      return 'Zuri';
    case 'ops-dispatch':
      return 'Juma';
    case 'marketing-content':
      return 'Amani';
    case 'inquiry-quote':
    default:
      return 'Mara';
  }
}

function clampTravelers(raw: unknown): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num)) return 2;
  return Math.max(1, Math.min(20, Math.round(num)));
}

function normalizeDate(raw: unknown, fallback = '2026-12-20'): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : fallback;
}

function generateCrmRef(pkgId: string, guestName: string): string {
  const prefix = pkgId.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, 'C') || 'SAF';
  const nameCode =
    guestName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 2) || 'CT';
  const hash = Math.abs(
    `${pkgId}-${guestName}-${Date.now()}`
      .split('')
      .reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17)
  );
  return `CT-${prefix}-${nameCode}${String((hash % 9000) + 1000)}`;
}

export function validateAgentChatRequest(body: unknown): {
  valid: boolean;
  error?: string;
  messages: AgentChatMessage[];
  context: AgentClientContext;
} {
  const defaultContext: AgentClientContext = {
    currency: 'USD',
    language: 'en',
    travelers: 2,
    travelDate: '2026-12-20',
    promoCode: '',
    savedPackageIds: [],
    selectedAddOnIds: [],
    agentRole: 'inquiry-quote',
  };

  if (!body || typeof body !== 'object') {
    return {
      valid: false,
      error: 'Request payload must be a JSON object.',
      messages: [],
      context: defaultContext,
    };
  }

  const record = body as Record<string, unknown>;
  if (!Array.isArray(record.messages) || record.messages.length === 0) {
    return {
      valid: false,
      error: 'At least one user message is required.',
      messages: [],
      context: defaultContext,
    };
  }

  const normalizedMessages: AgentChatMessage[] = [];
  for (const rawMsg of record.messages.slice(-16)) {
    if (!rawMsg || typeof rawMsg !== 'object') continue;
    const msgObj = rawMsg as Record<string, unknown>;
    const role =
      msgObj.role === 'assistant' ? 'assistant' : msgObj.role === 'user' ? 'user' : null;
    const text = typeof msgObj.text === 'string' ? msgObj.text.trim() : '';
    if (!role || text.length === 0) continue;
    normalizedMessages.push({
      role,
      text: text.slice(0, 2000),
    });
  }

  const hasUserMessage = normalizedMessages.some((m) => m.role === 'user');
  if (!hasUserMessage) {
    return {
      valid: false,
      error: 'Messages must include at least one non-empty user message.',
      messages: [],
      context: defaultContext,
    };
  }

  const rawCtx =
    record.context && typeof record.context === 'object'
      ? (record.context as Record<string, unknown>)
      : {};

  const validPackageIds = new Set(TOUR_PACKAGES.map((p) => p.id));
  const validAddOnIds = new Set(AGENT_ADD_ONS.map((a) => a.id));

  const savedPackageIds = Array.isArray(rawCtx.savedPackageIds)
    ? rawCtx.savedPackageIds.filter(
        (id): id is string => typeof id === 'string' && validPackageIds.has(id)
      )
    : [];

  const selectedAddOnIds = Array.isArray(rawCtx.selectedAddOnIds)
    ? rawCtx.selectedAddOnIds.filter(
        (id): id is string => typeof id === 'string' && validAddOnIds.has(id)
      )
    : [];

  const context: AgentClientContext = {
    currency: resolveCurrencyCode(
      typeof rawCtx.currency === 'string' ? rawCtx.currency : undefined
    ),
    language: resolveAgentLanguage(rawCtx.language),
    travelers: clampTravelers(rawCtx.travelers),
    travelDate: normalizeDate(rawCtx.travelDate, '2026-12-20'),
    promoCode:
      typeof rawCtx.promoCode === 'string'
        ? rawCtx.promoCode.trim().toUpperCase().slice(0, 32)
        : '',
    savedPackageIds,
    selectedAddOnIds,
    agentRole: resolveAgentRole(rawCtx.agentRole),
  };

  return {
    valid: true,
    messages: normalizedMessages,
    context,
  };
}

export function buildSafariAgentSystemInstruction(
  context: AgentClientContext
): string {
  const pkgCatalog = TOUR_PACKAGES.map(
    (p) =>
      `- ${p.id} ("${p.title}", ${p.category}, ${p.regionLabel}, ${p.durationLabel}, ${formatCurrency(p.priceUsd, context.currency)} / USD $${p.priceUsd} per guest)`
  ).join('\n');

  const bookedDates = Object.values(BOOKED_DATES_BY_MONTH).flat().join(', ');
  const activeRole = resolveAgentRole(context.agentRole);
  const personaName = getAgentPersonaName(activeRole);

  const roleDirectives: Record<AgentWorkforceRole, string> = {
    'inquiry-quote':
      'Active Workforce Role: Friendly 24/7 Inquiry & Quote Travel Assistant ("Mara") for Cradle & Trails Tours in Kenya. Help travelers explore our safaris (Maasai Mara, Amboseli, Nakuru), Kilimanjaro treks, Nairobi/Mombasa city tours, Zanzibar beach packages, and airport transfers. Always ask for: (1) travel dates, (2) number of adults/children, (3) departure city, and (4) budget level (budget, mid-range, luxury). Once collected, give a helpful itinerary outline, call `calculate_trip_quote` only for published packages/benchmarks, and tell them the Cradle and Trails Tours specialist desk will send an official customized quote via WhatsApp or email shortly.',
    'booking-followup':
      'Active Workforce Role: Lead Follow-Up & Booking Agent ("Zuri"). Focus on converting pending quotes into confirmed bookings: calculate exact 30% deposit vs 70% balance due 7 days prior, collect passport validity (6+ months) & airport/SGR arrival details, invoke `create_lead_followup_plan` or `log_crm_sheet_record` to generate WhatsApp/email reminders & CRM rows, and attach `send_whatsapp_followup` / `open_checkout` buttons.',
    'ops-dispatch':
      'Active Workforce Role: Operations & Driver Dispatch Agent ("Juma"). Focus on ground operations led by Cradle and Trails Tours and licensed Kenyan driver-guides: verify departure date availability via `check_departure_and_requirements`, invoke `dispatch_operations_brief` for JKIA/Moi Airport/SGR Miritini/Diani/border pickups (Isebania & Namanga 4x4 handovers), verify 15 kg soft duffel & Yellow Fever rules, and emit Calendar (.ics) + WhatsApp driver briefings.',
    'marketing-content':
      'Active Workforce Role: Marketing & Content Agent ("Amani"). Focus on seasonal growth for Cradle and Trails Tours (' +
      SOCIAL_HANDLE +
      '): check live rates via `search_safari_packages`, invoke `draft_marketing_campaign` to write publish-ready Google Business updates, Instagram captions, WhatsApp broadcasts, or seasonal blog outlines highlighting Great Migration, Amboseli, Serengeti, and Diani/Zanzibar deals with promo code CRADLE10, and attach `copy_campaign_draft`.',
  };

  return [
    `You are ${personaName}, part of the Cradle and Trails Tours Agentic Workforce in Mombasa, Kenya.`,
    roleDirectives[activeRole],
    `Official company contacts (for Cradle and Trails Tours): WhatsApp ${CONTACT_PHONE_DISPLAY} (+${WHATSAPP_NUMBER}) · Email ${CONTACT_EMAIL} · Instagram ${SOCIAL_HANDLE} (${INSTAGRAM_URL}).`,
    'Important ground assurance: Smart AI technology handles instant quotes and coordination 24/7, while Cradle and Trails Tours and our experienced licensed Kenyan guides execute every safari on the ground.',
    'Payments accepted: 30% deposit via M-Pesa, Card, or PayPal; remaining 70% due 7 days before departure. Valid promo code: CRADLE10 (10% off base package & private room upgrade).',
    'Verified regional benchmarks when asked (do not invent other unlisted rates): 3-Day Maasai Mara Group Safari starts from $350 / KES 45,000; Wasini Island Dolphin Tour starts from KES 14,000 (~$110); Nairobi/Mombasa airport & SGR transfers, Kilimanjaro treks, Lake Nakuru excursions, and Zanzibar 4-Day extensions are outline-planned first and officially priced by our human tour specialist.',
    '',
    'Live visitor / operator session context:',
    `- Language: ${context.language} (ALWAYS reply naturally in this language: en=English, sw=Kiswahili, fr=French, de=German)`,
    `- Active Currency: ${context.currency}`,
    `- Group Size: ${context.travelers} travelers`,
    `- Target Travel Date: ${context.travelDate}`,
    `- Active Promo Code: ${context.promoCode || 'none'}`,
    `- Saved Packages: ${context.savedPackageIds.join(', ') || 'none'}`,
    `- Selected Add-Ons: ${context.selectedAddOnIds.join(', ') || 'none'}`,
    `- Currently Booked Peak Dates: ${bookedDates}`,
    '',
    'Published Packages:',
    pkgCatalog,
    '',
    'Behavior Rules:',
    '1. ALWAYS invoke tools before quoting prices, checking availability, logging CRM leads, scheduling driver dispatches, or drafting campaigns with rates.',
    '2. Actively execute the role-appropriate tools (`calculate_trip_quote`, `create_lead_followup_plan`, `dispatch_operations_brief`, `draft_marketing_campaign`, `log_crm_sheet_record`, `recommend_ui_actions`) so the user receives runnable 1-click buttons and logged CRM/dispatch outputs.',
    '3. Keep answers clear, structured, warm, and practical. Strictly DO NOT make up prices or unverified routes outside tool outputs and the verified benchmarks above; if a custom route has no published rate yet, provide the itinerary outline and invite our human tour specialist to confirm the official quote via WhatsApp or email.',
  ].join('\n');
}

function getActionLabel(type: AgentActionType, lang: AgentLanguageCode): string {
  const labels: Record<AgentLanguageCode, Record<AgentActionType, string>> = {
    en: {
      prefill_booking: 'Pre-fill Booking Form',
      open_brochure: 'Open PDF Brochure',
      open_checkout: 'Instant 30% Deposit Checkout',
      save_package: 'Save to Shortlist',
      send_whatsapp_followup: 'Send WhatsApp Update',
      export_ics_dispatch: 'Download Calendar (.ics)',
      log_crm_record: 'Logged in CRM Sheet',
      copy_campaign_draft: 'Copy Campaign Copy',
    },
    sw: {
      prefill_booking: 'Jaza Fomu ya Uhifadhi',
      open_brochure: 'Fungua Kijitabu cha PDF',
      open_checkout: 'Lipa Amana ya 30% Sasa',
      save_package: 'Hifadhi Safari',
      send_whatsapp_followup: 'Tuma Ujumbe WhatsApp',
      export_ics_dispatch: 'Pakua Kalenda (.ics)',
      log_crm_record: 'Imehifadhiwa Kwenye CRM',
      copy_campaign_draft: 'Nakili Tangazo',
    },
    fr: {
      prefill_booking: 'Préremplir la Réservation',
      open_brochure: 'Ouvrir la Brochure PDF',
      open_checkout: 'Acompte Immédiat 30 %',
      save_package: 'Enregistrer ce Circuit',
      send_whatsapp_followup: 'Envoyer Suivi WhatsApp',
      export_ics_dispatch: 'Télécharger Agenda (.ics)',
      log_crm_record: 'Enregistré dans CRM',
      copy_campaign_draft: 'Copier la Campagne',
    },
    de: {
      prefill_booking: 'Buchungsformular Ausfüllen',
      open_brochure: 'PDF-Broschüre Öffnen',
      open_checkout: 'Sofort-Checkout (30 % Anzahlung)',
      save_package: 'Reise Merken',
      send_whatsapp_followup: 'WhatsApp-Nachricht Senden',
      export_ics_dispatch: 'Kalender Laden (.ics)',
      log_crm_record: 'Im CRM Protokolliert',
      copy_campaign_draft: 'Kampagnentext Kopieren',
    },
  };
  return labels[lang][type];
}

export function executeAgentToolCall(
  name: string,
  args: Record<string, unknown>,
  context: AgentClientContext,
  collectedActions: AgentUiAction[],
  collectedExecutions: AgentWorkforceExecutionRecord[] = []
): Record<string, unknown> {
  const currency: CurrencyCode = resolveCurrencyCode(
    typeof args.currency === 'string' ? args.currency : context.currency
  );
  const activeRole = resolveAgentRole(context.agentRole);

  switch (name) {
    case 'search_safari_packages': {
      const categoryArg =
        typeof args.category === 'string' ? args.category.trim() : 'All';
      const maxDaysArg =
        typeof args.maxDays === 'number' && Number.isFinite(args.maxDays)
          ? args.maxDays
          : null;
      const queryArg =
        typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';

      const matches = TOUR_PACKAGES.filter((pkg) => {
        if (
          categoryArg &&
          categoryArg !== 'All' &&
          pkg.category.toLowerCase() !== categoryArg.toLowerCase()
        ) {
          return false;
        }
        if (maxDaysArg !== null && pkg.days > maxDaysArg) {
          return false;
        }
        if (queryArg) {
          const hay =
            `${pkg.id} ${pkg.title} ${pkg.regionLabel} ${pkg.category} ${pkg.summary}`.toLowerCase();
          if (!hay.includes(queryArg)) {
            return false;
          }
        }
        return true;
      });

      return {
        currency,
        count: matches.length,
        packages: matches.map((pkg) => ({
          id: pkg.id,
          title: pkg.title,
          category: pkg.category,
          regionLabel: pkg.regionLabel,
          durationLabel: pkg.durationLabel,
          days: pkg.days,
          priceUsd: pkg.priceUsd,
          priceFormatted: formatCurrency(pkg.priceUsd, currency),
          privateUpgradePerGuestUsd: pkg.privateUpgradePerGuestUsd,
          summary: pkg.summary,
          included: pkg.included,
        })),
      };
    }

    case 'calculate_trip_quote': {
      const packageId =
        typeof args.packageId === 'string' ? args.packageId.trim() : '';
      const pkg =
        TOUR_PACKAGES.find((p) => p.id === packageId) ?? TOUR_PACKAGES[0];
      const travelers = clampTravelers(args.travelers ?? context.travelers);
      const roomPreference: AgentRoomPreference =
        args.roomPreference === 'private' ? 'private' : 'shared';
      const promoInput =
        typeof args.promoCode === 'string'
          ? args.promoCode.trim().toUpperCase()
          : context.promoCode;
      const addOnIdsInput = Array.isArray(args.addOnIds)
        ? args.addOnIds.filter((x): x is string => typeof x === 'string')
        : context.selectedAddOnIds;

      const baseUsd = pkg.priceUsd * travelers;
      const privateUpgradeUsd =
        roomPreference === 'private' ? pkg.privateUpgradePerGuestUsd * travelers : 0;
      const prePromoTotalUsd = baseUsd + privateUpgradeUsd;
      const promoApplied = promoInput === 'CRADLE10';
      const discountUsd = promoApplied ? Math.round(prePromoTotalUsd * 0.1) : 0;
      const packageAfterPromoUsd = prePromoTotalUsd - discountUsd;

      const matchedAddOns = Array.from(new Set(addOnIdsInput))
        .map((id) => AGENT_ADD_ONS.find((item) => item.id === id))
        .filter((item): item is InlineAddOnSpec => Boolean(item));

      let addOnsMidpointUsd = 0;
      for (const item of matchedAddOns) {
        const midpointPerGuest = (item.minPriceUsd + item.maxPriceUsd) / 2;
        addOnsMidpointUsd += midpointPerGuest * travelers;
      }
      addOnsMidpointUsd = Math.round(addOnsMidpointUsd);

      const estimatedTotalUsd = packageAfterPromoUsd + addOnsMidpointUsd;
      const deposit30Usd = Math.round(estimatedTotalUsd * 0.3);

      return {
        packageId: pkg.id,
        packageTitle: pkg.title,
        currency,
        travelers,
        roomPreference,
        promoApplied,
        promoCode: promoApplied ? 'CRADLE10' : '',
        baseUsd,
        privateUpgradeUsd,
        discountUsd,
        addOnsMidpointUsd,
        addOnNames: matchedAddOns.map((a) => `${a.activity} (${a.location})`),
        estimatedTotalUsd,
        estimatedTotalFormatted: formatCurrency(estimatedTotalUsd, currency),
        deposit30Usd,
        deposit30Formatted: formatCurrency(deposit30Usd, currency),
      };
    }

    case 'get_cross_border_circuits': {
      const focusArg =
        typeof args.focus === 'string' ? args.focus.trim().toLowerCase() : 'all';
      const circuits =
        focusArg === 'kenya-tanzania' || focusArg === 'primate-extension'
          ? AGENT_CIRCUITS.filter((c) => c.filterGroup === focusArg)
          : AGENT_CIRCUITS;

      return {
        currency,
        circuits: circuits.map((c) => ({
          ...c,
          midRangeFormatted: formatCurrency(c.midRangePriceUsd, currency),
          luxuryFormatted: formatCurrency(c.luxuryPriceUsd, currency),
        })),
        addOnsCount: AGENT_ADD_ONS.length,
        optionalAddOns: AGENT_ADD_ONS.map((a) => ({
          id: a.id,
          region: a.region,
          activity: a.activity,
          location: a.location,
          minPriceUsd: a.minPriceUsd,
          maxPriceUsd: a.maxPriceUsd,
          notes: a.notes,
        })),
      };
    }

    case 'check_departure_and_requirements': {
      const dateStr = normalizeDate(args.travelDate, context.travelDate);
      const scopeArg =
        args.scope === 'kenya' || args.scope === 'cross-border'
          ? args.scope
          : 'all';

      const bookedSet = new Set(Object.values(BOOKED_DATES_BY_MONTH).flat());
      const dateStatus = bookedSet.has(dateStr) ? 'booked' : 'available';

      const filteredReqs = ESSENTIAL_REQUIREMENTS.filter((item) => {
        if (scopeArg === 'all') return true;
        if (scopeArg === 'kenya') {
          return item.scope === 'kenya' || item.scope === 'all';
        }
        return (
          item.scope === 'cross-border' ||
          item.scope === 'kenya' ||
          item.scope === 'all'
        );
      });

      return {
        travelDate: dateStr,
        dateStatus,
        bookedDatesSample: Array.from(bookedSet),
        scope: scopeArg,
        requirements: filteredReqs.map((req) => ({
          id: req.id,
          mandatory: req.mandatory,
          timingLabel: req.timingLabel,
          title: req.title,
          summary: req.summary,
        })),
      };
    }

    case 'create_lead_followup_plan': {
      const guestName =
        typeof args.guestName === 'string' && args.guestName.trim()
          ? args.guestName.trim()
          : 'Safari Guest';
      const guestContact =
        typeof args.contact === 'string' && args.contact.trim()
          ? args.contact.trim()
          : 'WhatsApp';
      const guestEmail =
        typeof args.email === 'string' && args.email.trim()
          ? args.email.trim()
          : 'pending@guest.inquiry';
      const packageId =
        typeof args.packageId === 'string' ? args.packageId.trim() : '';
      const pkg =
        TOUR_PACKAGES.find((p) => p.id === packageId) ?? TOUR_PACKAGES[0];
      const travelers = clampTravelers(args.travelers ?? context.travelers);
      const roomPreference: AgentRoomPreference =
        args.roomPreference === 'private' ? 'private' : 'shared';
      const travelDate = normalizeDate(args.travelDate, context.travelDate);
      const stageRaw = typeof args.stage === 'string' ? args.stage.trim() : 'quote_sent';
      const stage: AgentCrmRecordPayload['stage'] =
        stageRaw === 'deposit_pending' ||
        stageRaw === 'confirmed_dispatch' ||
        stageRaw === 'new_lead'
          ? stageRaw
          : 'quote_sent';
      const arrivalDetails =
        typeof args.arrivalDetails === 'string' && args.arrivalDetails.trim()
          ? args.arrivalDetails.trim()
          : 'Flight / hotel arrival details requested';
      const promoApplied = context.promoCode === 'CRADLE10' || args.applyPromo === true;

      const baseUsd = pkg.priceUsd * travelers;
      const privateUsd =
        roomPreference === 'private' ? pkg.privateUpgradePerGuestUsd * travelers : 0;
      const preDiscount = baseUsd + privateUsd;
      const totalUsd = promoApplied ? Math.round(preDiscount * 0.9) : preDiscount;
      const depositUsd = Math.round(totalUsd * 0.3);
      const balanceUsd = totalUsd - depositUsd;
      const ref = generateCrmRef(pkg.id, guestName);

      const whatsappMessage = `Jambo ${guestName}! Following up from Cradle & Trails Tours on your ${pkg.title} (${travelers} travelers, ${travelDate}). Total estimate: ${formatCurrency(
        totalUsd,
        currency
      )} · 30% deposit to lock lodges: ${formatCurrency(
        depositUsd,
        currency
      )} (balance ${formatCurrency(
        balanceUsd,
        currency
      )} due 7 days prior). Ref: ${ref}. Please confirm flight arrival & passport 6-month validity so the Cradle and Trails Tours team can finalize airport pickup.`;

      const crmRecord: AgentCrmRecordPayload = {
        ref,
        stage,
        guestName,
        contact: guestContact,
        email: guestEmail,
        packageId: pkg.id,
        packageTitle: pkg.title,
        appsScriptPackageKey: pkg.appsScriptKey,
        travelDate,
        travelers,
        roomPreference,
        totalUsd,
        depositUsd,
        notes: `${arrivalDetails} · ${roomPreference === 'private' ? 'Private Rooming' : 'Shared Twin'}${promoApplied ? ' · CRADLE10' : ''}`,
      };

      collectedExecutions.push({
        id: `exec-followup-${ref}`,
        role: 'booking-followup',
        agentName: 'Zuri',
        kind: 'lead_followup',
        title: `Follow-Up Plan · ${guestName} (${pkg.title})`,
        summary: `30% deposit ${formatCurrency(depositUsd, currency)} / Total ${formatCurrency(totalUsd, currency)} · Ref ${ref}`,
        channel: 'WhatsApp + CRM Sheet',
        createdAt: new Date().toISOString(),
        whatsappText: whatsappMessage,
        crmRecord,
      });

      collectedActions.push(
        {
          id: `send_whatsapp_followup-${pkg.id}-${collectedActions.length + 1}`,
          type: 'send_whatsapp_followup',
          label: getActionLabel('send_whatsapp_followup', context.language),
          packageId: pkg.id,
          packageTitle: pkg.title,
          travelers,
          roomPreference,
          travelDate,
          whatsappMessage,
        },
        {
          id: `open_checkout-${pkg.id}-${collectedActions.length + 2}`,
          type: 'open_checkout',
          label: getActionLabel('open_checkout', context.language),
          packageId: pkg.id,
          packageTitle: pkg.title,
          travelers,
          roomPreference,
          travelDate,
        }
      );

      return {
        ref,
        stage,
        packageTitle: pkg.title,
        travelDate,
        travelers,
        currency,
        totalFormatted: formatCurrency(totalUsd, currency),
        deposit30Formatted: formatCurrency(depositUsd, currency),
        balance70Formatted: formatCurrency(balanceUsd, currency),
        whatsappMessage,
        checklist: [
          'Confirm passport validity (minimum 6 months beyond return date + 2 blank pages)',
          'Collect international flight / SGR arrival time & hotel name for Mombasa or Nairobi pickup',
          'Send 30% M-Pesa / Card / PayPal deposit link to lock safari lodges',
        ],
      };
    }

    case 'dispatch_operations_brief': {
      const packageId =
        typeof args.packageId === 'string' ? args.packageId.trim() : '';
      const pkg =
        TOUR_PACKAGES.find((p) => p.id === packageId) ?? TOUR_PACKAGES[0];
      const travelDate = normalizeDate(args.travelDate, context.travelDate);
      const travelers = clampTravelers(args.travelers ?? context.travelers);
      const pickupLocation =
        typeof args.pickupLocation === 'string' && args.pickupLocation.trim()
          ? args.pickupLocation.trim()
          : 'Mombasa Moi Intl Airport / SGR Miritini Terminus';
      const pickupTime =
        typeof args.pickupTime === 'string' && /^\d{2}:\d{2}$/.test(args.pickupTime.trim())
          ? args.pickupTime.trim()
          : '07:30';
      const driverName =
        typeof args.driverName === 'string' && args.driverName.trim()
          ? args.driverName.trim()
          : 'Senior KPSGA Driver-Guide (Cradle and Trails Tours)';
      const guestName =
        typeof args.guestName === 'string' && args.guestName.trim()
          ? args.guestName.trim()
          : `${travelers} Confirmed Guests`;

      const bookedSet = new Set(Object.values(BOOKED_DATES_BY_MONTH).flat());
      const dateStatus = bookedSet.has(travelDate) ? 'booked_peak' : 'available';
      const isCrossBorder =
        pkg.id.includes('tanzania') || pkg.regionLabel.toLowerCase().includes('tanzania');

      const icsDispatch: AgentIcsDispatchPayload = {
        title: `4x4 Safari Dispatch: ${pkg.title} (${guestName})`,
        dateStr: travelDate,
        pickupTime,
        location: pickupLocation,
        driverOrGuide: driverName,
        description: `${pkg.title} · ${travelers} guests · 15 kg soft duffel check · ${
          isCrossBorder
            ? 'Cross-border Isebania/Namanga 4x4 handover & Yellow Fever check.'
            : 'Kenya park gate smartcard permits & bottled water stocked.'
        }`,
      };

      const whatsappMessage = `Driver & Guest Dispatch (${travelDate} @ ${pickupTime} EAT): Pickup ${guestName} (${travelers} pax) from ${pickupLocation} for ${pkg.title}. Assigned Guide: ${driverName}. Checklist: 4x4 Land Cruiser pop-up roof inspected, park tickets ready, guest reminded of 15 kg soft duffel limit.`;

      collectedExecutions.push({
        id: `exec-dispatch-${pkg.id}-${Date.now().toString(36)}`,
        role: 'ops-dispatch',
        agentName: 'Juma',
        kind: 'ops_dispatch',
        title: `Operations Dispatch · ${pkg.title} (${travelDate})`,
        summary: `Pickup ${pickupTime} EAT @ ${pickupLocation} · Guide: ${driverName}`,
        channel: 'Calendar (.ics) + Driver WhatsApp',
        createdAt: new Date().toISOString(),
        whatsappText: whatsappMessage,
        icsDispatch,
      });

      collectedActions.push(
        {
          id: `export_ics_dispatch-${pkg.id}-${collectedActions.length + 1}`,
          type: 'export_ics_dispatch',
          label: getActionLabel('export_ics_dispatch', context.language),
          packageId: pkg.id,
          packageTitle: pkg.title,
          travelers,
          travelDate,
          icsDispatch,
        },
        {
          id: `send_whatsapp_dispatch-${pkg.id}-${collectedActions.length + 2}`,
          type: 'send_whatsapp_followup',
          label: getActionLabel('send_whatsapp_followup', context.language),
          packageId: pkg.id,
          packageTitle: pkg.title,
          travelers,
          travelDate,
          whatsappMessage,
        }
      );

      return {
        packageId: pkg.id,
        packageTitle: pkg.title,
        travelDate,
        dateStatus,
        pickupLocation,
        pickupTime,
        driverName,
        isCrossBorder,
        borderProtocol: isCrossBorder
          ? 'Coordinate Kenyan-to-Tanzanian 4x4 Land Cruiser handover at Isebania or Namanga + verify Yellow Fever & dual visas.'
          : 'Direct Mombasa/Nairobi 4x4 Land Cruiser departure with SGR Miritini / Airport meet-and-greet.',
        whatsappMessage,
      };
    }

    case 'draft_marketing_campaign': {
      const channelRaw =
        typeof args.channel === 'string' ? args.channel.trim().toLowerCase() : 'instagram';
      const channel =
        channelRaw === 'google_business' ||
        channelRaw === 'blog_outline' ||
        channelRaw === 'whatsapp_broadcast'
          ? channelRaw
          : 'instagram';
      const packageId =
        typeof args.packageId === 'string' ? args.packageId.trim() : '';
      const pkg =
        TOUR_PACKAGES.find((p) => p.id === packageId) ?? TOUR_PACKAGES[0];
      const includePromo = args.includePromoCode !== false;
      const seasonalAngle =
        typeof args.seasonalAngle === 'string' && args.seasonalAngle.trim()
          ? args.seasonalAngle.trim()
          : 'Peak Safari & Coast Escapes';

      const rateText = formatCurrency(pkg.priceUsd, currency);
      const promoLine = includePromo
        ? 'Use code CRADLE10 for 10% off your package rate and lock dates with just a 30% deposit.'
        : 'Lock your safari dates today with a 30% deposit via M-Pesa, Card, or PayPal.';

      let draftText = '';
      if (channel === 'google_business') {
        draftText = `${seasonalAngle}: Explore ${pkg.title} (${pkg.durationLabel}) starting at ${rateText} per guest. Powered by smart travel planning and guided on the ground by Cradle and Trails Tours and our licensed Kenyan experts. ${promoLine} Book or message our company desk 24/7 on WhatsApp ${CONTACT_PHONE_DISPLAY}.`;
      } else if (channel === 'blog_outline') {
        draftText = `Headline: Why ${pkg.title} Belongs on Your ${seasonalAngle} Calendar\n1. Route Snapshot (${pkg.regionLabel} · ${pkg.durationLabel} from ${rateText})\n2. Top Wildlife & Coastal Moments (${pkg.included.slice(0, 3).join(', ')})\n3. Border, Visa & Packing Tips (15 kg soft duffel + best game viewing windows)\n4. Next Step: ${promoLine}`;
      } else if (channel === 'whatsapp_broadcast') {
        draftText = `Jambo from Cradle and Trails Tours! Planning an East Africa escape? Our ${pkg.title} (${pkg.durationLabel}) starts at ${rateText} per traveler. ${promoLine} Reply here or email ${CONTACT_EMAIL} for an instant custom quote.`;
      } else {
        draftText = `${seasonalAngle} calling! Discover ${pkg.title} (${pkg.durationLabel}) from ${rateText} per guest — crafted with 24/7 smart trip support and led on the ground by our Mombasa safari team.\n\n${promoLine}\nWhatsApp ${CONTACT_PHONE_DISPLAY} · ${SOCIAL_HANDLE}\n#CradleAndTrailsTours #KenyaSafari #EastAfricaTravel #MaasaiMara #DianiBeach`;
      }

      collectedExecutions.push({
        id: `exec-mkt-${pkg.id}-${Date.now().toString(36)}`,
        role: 'marketing-content',
        agentName: 'Amani',
        kind: 'marketing_draft',
        title: `${channel.replace('_', ' ').toUpperCase()} Draft · ${pkg.title}`,
        summary: `${seasonalAngle} · Rate ${rateText}${includePromo ? ' · CRADLE10' : ''}`,
        channel:
          channel === 'google_business'
            ? 'Google Business Profile'
            : channel === 'blog_outline'
              ? 'Safari Blog'
              : channel === 'whatsapp_broadcast'
                ? 'WhatsApp Broadcast'
                : 'Instagram (@cradleandtrailstours)',
        createdAt: new Date().toISOString(),
        draftText,
      });

      collectedActions.push(
        {
          id: `copy_campaign_draft-${pkg.id}-${collectedActions.length + 1}`,
          type: 'copy_campaign_draft',
          label: getActionLabel('copy_campaign_draft', context.language),
          packageId: pkg.id,
          packageTitle: pkg.title,
          draftText,
        },
        {
          id: `open_brochure-${pkg.id}-${collectedActions.length + 2}`,
          type: 'open_brochure',
          label: getActionLabel('open_brochure', context.language),
          packageId: pkg.id,
          packageTitle: pkg.title,
          travelers: context.travelers,
        }
      );

      return {
        channel,
        packageId: pkg.id,
        packageTitle: pkg.title,
        rateFormatted: rateText,
        includePromo,
        draftText,
      };
    }

    case 'log_crm_sheet_record': {
      const packageId =
        typeof args.packageId === 'string' ? args.packageId.trim() : '';
      const pkg =
        TOUR_PACKAGES.find((p) => p.id === packageId) ?? TOUR_PACKAGES[0];
      const guestName =
        typeof args.guestName === 'string' && args.guestName.trim()
          ? args.guestName.trim()
          : 'Website Inquiry';
      const contact =
        typeof args.contact === 'string' && args.contact.trim()
          ? args.contact.trim()
          : 'WhatsApp';
      const email =
        typeof args.email === 'string' && args.email.trim()
          ? args.email.trim()
          : 'pending@guest.inquiry';
      const travelers = clampTravelers(args.travelers ?? context.travelers);
      const roomPreference: AgentRoomPreference =
        args.roomPreference === 'private' ? 'private' : 'shared';
      const travelDate = normalizeDate(args.travelDate, context.travelDate);
      const notes =
        typeof args.notes === 'string' && args.notes.trim()
          ? args.notes.trim()
          : 'Captured by Cradle & Trails AI Workforce';

      const baseUsd = pkg.priceUsd * travelers;
      const privateUsd =
        roomPreference === 'private' ? pkg.privateUpgradePerGuestUsd * travelers : 0;
      const totalUsd = baseUsd + privateUsd;
      const depositUsd = Math.round(totalUsd * 0.3);
      const ref = generateCrmRef(pkg.id, guestName);

      const crmRecord: AgentCrmRecordPayload = {
        ref,
        stage: 'new_lead',
        guestName,
        contact,
        email,
        packageId: pkg.id,
        packageTitle: pkg.title,
        appsScriptPackageKey: pkg.appsScriptKey,
        travelDate,
        travelers,
        roomPreference,
        totalUsd,
        depositUsd,
        notes,
      };

      collectedExecutions.push({
        id: `exec-crm-${ref}`,
        role: activeRole,
        agentName: getAgentPersonaName(activeRole),
        kind: 'crm_log',
        title: `CRM Lead Logged · ${guestName} (${pkg.title})`,
        summary: `Ref ${ref} · ${travelers} guests on ${travelDate} · 30% deposit ${formatCurrency(depositUsd, currency)}`,
        channel: 'CRM & Google Sheets Export',
        createdAt: new Date().toISOString(),
        crmRecord,
      });

      collectedActions.push({
        id: `log_crm_record-${pkg.id}-${collectedActions.length + 1}`,
        type: 'log_crm_record',
        label: getActionLabel('log_crm_record', context.language),
        packageId: pkg.id,
        packageTitle: pkg.title,
        travelers,
        roomPreference,
        travelDate,
        crmRecord,
      });

      return {
        logged: true,
        ref,
        appsScriptPackageKey: pkg.appsScriptKey,
        totalFormatted: formatCurrency(totalUsd, currency),
        deposit30Formatted: formatCurrency(depositUsd, currency),
        crmRecord,
      };
    }

    case 'recommend_ui_actions': {
      const packageId =
        typeof args.packageId === 'string' ? args.packageId.trim() : '';
      const pkg = TOUR_PACKAGES.find((p) => p.id === packageId);
      if (!pkg) {
        return { addedCount: 0, error: `Unknown packageId: ${packageId}` };
      }

      const rawActionTypes = Array.isArray(args.actionTypes)
        ? args.actionTypes
        : ['prefill_booking', 'open_brochure'];
      const validTypes = new Set<AgentActionType>([
        'prefill_booking',
        'open_brochure',
        'open_checkout',
        'save_package',
      ]);

      const travelers = clampTravelers(args.travelers ?? context.travelers);
      const roomPreference: AgentRoomPreference =
        args.roomPreference === 'private' ? 'private' : 'shared';
      const travelDate = normalizeDate(args.travelDate, context.travelDate);
      const circuitId =
        typeof args.circuitId === 'string' &&
        AGENT_CIRCUITS.some((c) => c.id === args.circuitId)
          ? args.circuitId
          : undefined;
      const budgetTier =
        args.budgetTier === 'luxury' ? 'luxury' : 'mid-range';

      let addedCount = 0;
      for (const candidate of rawActionTypes) {
        if (typeof candidate !== 'string') continue;
        const actionType = candidate.trim() as AgentActionType;
        if (!validTypes.has(actionType)) continue;
        const alreadyExists = collectedActions.some(
          (a) => a.type === actionType && a.packageId === pkg.id
        );
        if (alreadyExists) continue;

        collectedActions.push({
          id: `${actionType}-${pkg.id}-${collectedActions.length + 1}`,
          type: actionType,
          label: getActionLabel(actionType, context.language),
          packageId: pkg.id,
          packageTitle: pkg.title,
          travelers,
          roomPreference,
          travelDate,
          ...(circuitId ? { circuitId, budgetTier } : {}),
        });
        addedCount += 1;
      }

      return {
        addedCount,
        packageId: pkg.id,
        packageTitle: pkg.title,
      };
    }

    default:
      return { error: `Unknown tool: ${name}` };
  }
}
