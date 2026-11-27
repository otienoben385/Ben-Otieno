import type { CurrencyCode, LanguageCode } from './travelLogic';
import { formatCurrency } from './currency';

export type MultiCountryFilter = 'all' | 'kenya-tanzania' | 'primate-extension';
export type CircuitBudgetTier = 'mid-range' | 'luxury';

export interface MultiCountryCircuit {
  id:
    | 'classic-safari-beach'
    | 'coastal-kilimanjaro-loop'
    | 'big-five-gorillas'
    | 'grand-east-africa-loop';
  filterGroup: Exclude<MultiCountryFilter, 'all'>;
  countriesEn: string;
  idealDurationEn: string;
  minDays: number;
  maxDays: number;
  midRangePriceUsd: number;
  luxuryPriceUsd: number;
  linkedPackageId: string;
  routeStopsEn: string[];
}

export const MULTI_COUNTRY_CIRCUITS: MultiCountryCircuit[] = [
  {
    id: 'classic-safari-beach',
    filterGroup: 'kenya-tanzania',
    countriesEn: 'Kenya + Tanzania',
    idealDurationEn: '10–14 Days',
    minDays: 10,
    maxDays: 14,
    midRangePriceUsd: 2650,
    luxuryPriceUsd: 4450,
    linkedPackageId: 'kenya-tanzania-combo',
    routeStopsEn: [
      'Nairobi',
      'Masai Mara',
      'Serengeti',
      'Ngorongoro Crater',
      'Zanzibar',
    ],
  },
  {
    id: 'coastal-kilimanjaro-loop',
    filterGroup: 'kenya-tanzania',
    countriesEn: 'Kenya + Tanzania',
    idealDurationEn: '7–10 Days',
    minDays: 7,
    maxDays: 10,
    midRangePriceUsd: 1850,
    luxuryPriceUsd: 3250,
    linkedPackageId: 'bush-beach-combo',
    routeStopsEn: [
      'Mombasa / Diani',
      'Tsavo West',
      'Amboseli',
      'Arusha / Kilimanjaro',
      'Zanzibar',
    ],
  },
  {
    id: 'big-five-gorillas',
    filterGroup: 'primate-extension',
    countriesEn: 'Kenya + Uganda (or Rwanda)',
    idealDurationEn: '9 Days / 8 Nights',
    minDays: 9,
    maxDays: 9,
    midRangePriceUsd: 3450,
    luxuryPriceUsd: 5650,
    linkedPackageId: 'kenya-tanzania-combo',
    routeStopsEn: [
      'Nairobi',
      'Masai Mara',
      'Entebbe',
      'Bwindi Impenetrable Forest (or Kigali → Volcanoes NP)',
    ],
  },
  {
    id: 'grand-east-africa-loop',
    filterGroup: 'primate-extension',
    countriesEn: 'Kenya + Tanzania + Uganda/Rwanda',
    idealDurationEn: '14–21 Days',
    minDays: 14,
    maxDays: 21,
    midRangePriceUsd: 4950,
    luxuryPriceUsd: 7850,
    linkedPackageId: 'kenya-tanzania-combo',
    routeStopsEn: [
      'Nairobi',
      'Masai Mara',
      'Serengeti',
      'Ngorongoro',
      'Kigali / Volcanoes NP (or Bwindi)',
    ],
  },
];

export function filterMultiCountryCircuits(
  circuits: MultiCountryCircuit[],
  filter: MultiCountryFilter
): MultiCountryCircuit[] {
  if (filter === 'all') return circuits;
  return circuits.filter((circuit) => circuit.filterGroup === filter);
}

export function getCircuitTierPriceUsd(
  circuit: MultiCountryCircuit,
  tier: CircuitBudgetTier
): number {
  return tier === 'luxury' ? circuit.luxuryPriceUsd : circuit.midRangePriceUsd;
}

export function buildMultiCountryBookingNote(params: {
  theme: string;
  countries: string;
  duration: string;
  tierLabel: string;
  tierPriceUsd: number;
  currency: CurrencyCode;
  routeStops: string[];
  borderHandover: string;
  language: LanguageCode;
}): string {
  const routeString = params.routeStops.join(' -> ');
  const priceText = formatCurrency(params.tierPriceUsd, params.currency);

  switch (params.language) {
    case 'sw':
      return `Safari ya Nchi Nyingi [${params.tierLabel} · ${priceText}]: ${params.theme} (${params.countries}, ${params.duration}) — Njia: ${routeString}. ${params.borderHandover}`;
    case 'fr':
      return `Circuit Multi-Pays [${params.tierLabel} · ${priceText}] : ${params.theme} (${params.countries}, ${params.duration}) — Itinéraire : ${routeString}. ${params.borderHandover}`;
    case 'de':
      return `Länderübergreifende Route [${params.tierLabel} · ${priceText}]: ${params.theme} (${params.countries}, ${params.duration}) — Route: ${routeString}. ${params.borderHandover}`;
    default:
      return `Multi-Country Circuit [${params.tierLabel} · ${priceText}]: ${params.theme} (${params.countries}, ${params.duration}) — Route: ${routeString}. ${params.borderHandover}`;
  }
}

export function buildMultiCountryWhatsAppMessage(params: {
  theme: string;
  countries: string;
  duration: string;
  tierLabel: string;
  routeStops: string[];
  startingPriceUsd: number;
  currency: CurrencyCode;
  travelers: number;
  travelDate: string;
  language: LanguageCode;
}): string {
  const routeString = params.routeStops.join(' -> ');
  const priceText = formatCurrency(params.startingPriceUsd, params.currency);
  const dateSuffix = params.travelDate ? ` (${params.travelDate})` : '';

  switch (params.language) {
    case 'sw':
      return `Habari Cradle and Trails Tours! Ningependa maelezo ya safari ya nchi nyingi (${params.tierLabel}): ${params.theme} (${params.countries}, ${params.duration}, kuanzia ${priceText}/msafiri) kwa wasafiri ${params.travelers}${dateSuffix}. Njia: ${routeString}.`;
    case 'fr':
      return `Bonjour Cradle and Trails Tours ! Je souhaite un devis pour le circuit multi-pays (${params.tierLabel}) : ${params.theme} (${params.countries}, ${params.duration}, dès ${priceText}/voyageur) pour ${params.travelers} voyageurs${dateSuffix}. Itinéraire : ${routeString}.`;
    case 'de':
      return `Hallo Cradle and Trails Tours! Ich interessiere mich für die Länder-Kombination (${params.tierLabel}): ${params.theme} (${params.countries}, ${params.duration}, ab ${priceText}/Person) für ${params.travelers} Reisende${dateSuffix}. Route: ${routeString}.`;
    default:
      return `Hello Cradle and Trails Tours! I'd like a custom ${params.tierLabel} quote for the multi-country itinerary: ${params.theme} (${params.countries}, ${params.duration}, from ${priceText}/guest) for ${params.travelers} travelers${dateSuffix}. Route: ${routeString}.`;
  }
}

export type TimelineTransitMode = 'road-4x4' | 'border-handover' | 'bush-flight' | 'coastal-sgr';

export interface TimelineTransitSegment {
  toStop: string;
  mode: TimelineTransitMode;
  durationLabel: string;
  distanceLabel: string;
  borderCrossing: boolean;
}

export interface ChronologicalTimelineEntry {
  index: number;
  stopName: string;
  countryTag: string;
  dayStart: number;
  dayEnd: number;
  nights: number;
  stayTierLabel: string;
  highlightNote: string;
  transitToNext: TimelineTransitSegment | null;
}

export function reorderRouteStops(
  stops: string[],
  fromIndex: number,
  toIndex: number
): string[] {
  const copy = [...stops];
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= copy.length ||
    toIndex >= copy.length ||
    fromIndex === toIndex
  ) {
    return copy;
  }
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

type CanonicalHub =
  | 'nairobi'
  | 'mara'
  | 'serengeti'
  | 'ngorongoro'
  | 'zanzibar'
  | 'mombasa-diani'
  | 'tsavo'
  | 'amboseli'
  | 'arusha-kili'
  | 'entebbe'
  | 'bwindi-volcanoes'
  | 'other';

function detectCanonicalHub(stopName: string): {
  hub: CanonicalHub;
  country: 'KE' | 'TZ' | 'UG/RW' | 'EA';
  countryLabel: string;
  defaultNights: number;
} {
  const lower = stopName.toLowerCase();
  if (lower.includes('nairobi')) {
    return { hub: 'nairobi', country: 'KE', countryLabel: 'Kenya', defaultNights: 1 };
  }
  if (lower.includes('mara')) {
    return { hub: 'mara', country: 'KE', countryLabel: 'Kenya', defaultNights: 3 };
  }
  if (lower.includes('serengeti')) {
    return { hub: 'serengeti', country: 'TZ', countryLabel: 'Tanzania', defaultNights: 3 };
  }
  if (lower.includes('ngorongoro')) {
    return { hub: 'ngorongoro', country: 'TZ', countryLabel: 'Tanzania', defaultNights: 2 };
  }
  if (lower.includes('zanzibar') || lower.includes('sansibar')) {
    return { hub: 'zanzibar', country: 'TZ', countryLabel: 'Tanzania', defaultNights: 3 };
  }
  if (lower.includes('mombasa') || lower.includes('diani')) {
    return { hub: 'mombasa-diani', country: 'KE', countryLabel: 'Kenya', defaultNights: 2 };
  }
  if (lower.includes('tsavo')) {
    return { hub: 'tsavo', country: 'KE', countryLabel: 'Kenya', defaultNights: 1 };
  }
  if (lower.includes('amboseli')) {
    return { hub: 'amboseli', country: 'KE', countryLabel: 'Kenya', defaultNights: 2 };
  }
  if (lower.includes('arusha') || lower.includes('kilimanjaro')) {
    return { hub: 'arusha-kili', country: 'TZ', countryLabel: 'Tanzania', defaultNights: 1 };
  }
  if (lower.includes('entebbe')) {
    return { hub: 'entebbe', country: 'UG/RW', countryLabel: 'Uganda', defaultNights: 1 };
  }
  if (
    lower.includes('bwindi') ||
    lower.includes('volcanoes') ||
    lower.includes('kigali') ||
    lower.includes('vulkan')
  ) {
    return { hub: 'bwindi-volcanoes', country: 'UG/RW', countryLabel: 'Uganda / Rwanda', defaultNights: 3 };
  }
  return { hub: 'other', country: 'EA', countryLabel: 'East Africa', defaultNights: 2 };
}

function resolveTransitSegment(
  fromStop: string,
  toStop: string,
  language: LanguageCode
): TimelineTransitSegment {
  const fromMeta = detectCanonicalHub(fromStop);
  const toMeta = detectCanonicalHub(toStop);
  const pair = `${fromMeta.hub}->${toMeta.hub}`;
  const reversePair = `${toMeta.hub}->${fromMeta.hub}`;
  const borderCrossing =
    fromMeta.country !== toMeta.country &&
    fromMeta.country !== 'EA' &&
    toMeta.country !== 'EA';

  const hoursSuffix = language === 'de' ? 'Std.' : language === 'sw' ? 'saa' : 'hrs';
  const minsSuffix = language === 'de' ? 'Min.' : language === 'sw' ? 'dak.' : 'min';

  const matches = (a: string, b: string) =>
    pair === `${a}->${b}` || reversePair === `${a}->${b}`;

  if (matches('nairobi', 'mara')) {
    return {
      toStop,
      mode: 'road-4x4',
      durationLabel: `~5.5 ${hoursSuffix}`,
      distanceLabel: '275 km',
      borderCrossing: false,
    };
  }
  if (matches('mara', 'serengeti')) {
    return {
      toStop,
      mode: 'border-handover',
      durationLabel: `~6 ${hoursSuffix}`,
      distanceLabel: '240 km (Isebania)',
      borderCrossing: true,
    };
  }
  if (matches('serengeti', 'ngorongoro')) {
    return {
      toStop,
      mode: 'road-4x4',
      durationLabel: `~3.5 ${hoursSuffix}`,
      distanceLabel: '145 km',
      borderCrossing: false,
    };
  }
  if (matches('ngorongoro', 'zanzibar') || matches('serengeti', 'zanzibar') || matches('arusha-kili', 'zanzibar')) {
    return {
      toStop,
      mode: 'bush-flight',
      durationLabel: `~1 hr 25 ${minsSuffix}`,
      distanceLabel: '540 km air',
      borderCrossing: false,
    };
  }
  if (matches('mombasa-diani', 'tsavo')) {
    return {
      toStop,
      mode: 'coastal-sgr',
      durationLabel: `~3.5 ${hoursSuffix}`,
      distanceLabel: '220 km',
      borderCrossing: false,
    };
  }
  if (matches('tsavo', 'amboseli')) {
    return {
      toStop,
      mode: 'road-4x4',
      durationLabel: `~2.5 ${hoursSuffix}`,
      distanceLabel: '130 km',
      borderCrossing: false,
    };
  }
  if (matches('amboseli', 'arusha-kili')) {
    return {
      toStop,
      mode: 'border-handover',
      durationLabel: `~3 ${hoursSuffix}`,
      distanceLabel: '140 km (Namanga)',
      borderCrossing: true,
    };
  }
  if (matches('mara', 'entebbe') || matches('nairobi', 'entebbe') || matches('ngorongoro', 'bwindi-volcanoes') || matches('serengeti', 'bwindi-volcanoes')) {
    return {
      toStop,
      mode: 'bush-flight',
      durationLabel: `~1 hr 30 ${minsSuffix}`,
      distanceLabel: 'Regional flight',
      borderCrossing: true,
    };
  }
  if (matches('entebbe', 'bwindi-volcanoes')) {
    return {
      toStop,
      mode: 'bush-flight',
      durationLabel: `~1 hr 15 ${minsSuffix}`,
      distanceLabel: 'Charter / 4x4 link',
      borderCrossing: false,
    };
  }

  return {
    toStop,
    mode: borderCrossing ? 'border-handover' : 'road-4x4',
    durationLabel: borderCrossing ? `~4.5 ${hoursSuffix}` : `~3.5 ${hoursSuffix}`,
    distanceLabel: borderCrossing ? 'Cross-border 4x4' : '4x4 Safari Transfer',
    borderCrossing,
  };
}

export function buildChronologicalTimeline(params: {
  circuit: MultiCountryCircuit;
  orderedStops: string[];
  tier: CircuitBudgetTier;
  language: LanguageCode;
}): ChronologicalTimelineEntry[] {
  const { orderedStops, tier, language } = params;
  const stayLabelByLang: Record<LanguageCode, Record<CircuitBudgetTier, string>> = {
    en: {
      'mid-range': 'Comfort Safari Lodge / Tented Camp',
      luxury: 'Luxury Boutique Camp & Coastal Villa',
    },
    sw: {
      'mid-range': 'Loji ya Kati / Kambi ya Hema',
      luxury: 'Kambi ya Kifahari & Hoteli ya Pwani',
    },
    fr: {
      'mid-range': 'Lodge Confort / Camp de Toile',
      luxury: 'Camp de Luxe & Villa Côtière',
    },
    de: {
      'mid-range': 'Komfort-Safari-Lodge / Zeltcamp',
      luxury: 'Luxus-Zeltcamp & Küsten-Resort',
    },
  };

  let currentDay = 1;
  return orderedStops.map((stopName, idx) => {
    const meta = detectCanonicalHub(stopName);
    const nights =
      idx === orderedStops.length - 1 ? Math.max(1, meta.defaultNights - 1) : meta.defaultNights;
    const dayStart = currentDay;
    const dayEnd = dayStart + nights;
    currentDay = dayEnd;

    const nextStop = idx < orderedStops.length - 1 ? orderedStops[idx + 1] : null;
    const transitToNext = nextStop
      ? resolveTransitSegment(stopName, nextStop, language)
      : null;

    const highlightNote =
      idx === 0
        ? language === 'sw'
          ? 'Mapokezi & kuanza kwa ratiba'
          : language === 'fr'
            ? 'Accueil & Briefing Safari'
            : language === 'de'
              ? 'Begrüßung & Safari-Auftakt'
              : 'Arrival Briefing & First Sector'
        : idx === orderedStops.length - 1
          ? language === 'sw'
            ? 'Hitimisho & safari ya kurudi'
            : language === 'fr'
              ? 'Dernières Étapes & Départ'
              : language === 'de'
                ? 'Finale & Transfer zum Rückflug'
                : 'Finale Highlights & Departure Link'
          : language === 'sw'
            ? 'Safari kamili & kulala kambini'
            : language === 'fr'
              ? 'Exploration & Nuitées sur place'
              : language === 'de'
                ? 'Ganztages-Pirsch & Übernachtung'
                : 'Full-Day Exploration & Overnight Stay';

    return {
      index: idx,
      stopName,
      countryTag: meta.countryLabel,
      dayStart,
      dayEnd,
      nights,
      stayTierLabel: stayLabelByLang[language][tier],
      highlightNote,
      transitToNext,
    };
  });
}
