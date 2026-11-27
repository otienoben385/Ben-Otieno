import type { LanguageCode, RoomPreference } from './travelLogic';

export type ResidencyTier = 'non-resident' | 'ea-resident' | 'kenyan-citizen';
export type SafariSeasonId = 'peak' | 'shoulder' | 'green';

export const CHILD_RATE_MULTIPLIER = 0.6; // Children 3–11 yrs pay 60% of adult rate (40% off)

export interface ResidencyRule {
  id: ResidencyTier;
  multiplier: number;
  discountPercent: number;
}

export interface SeasonRule {
  id: SafariSeasonId;
  multiplier: number;
  adjustmentPercent: number; // +15, 0, or -12
}

export const RESIDENCY_RULES: Record<ResidencyTier, ResidencyRule> = {
  'non-resident': {
    id: 'non-resident',
    multiplier: 1,
    discountPercent: 0,
  },
  'ea-resident': {
    id: 'ea-resident',
    multiplier: 0.82,
    discountPercent: 18,
  },
  'kenyan-citizen': {
    id: 'kenyan-citizen',
    multiplier: 0.72,
    discountPercent: 28,
  },
};

export const SEASON_RULES: Record<SafariSeasonId, SeasonRule> = {
  peak: {
    id: 'peak',
    multiplier: 1.15,
    adjustmentPercent: 15,
  },
  shoulder: {
    id: 'shoulder',
    multiplier: 1,
    adjustmentPercent: 0,
  },
  green: {
    id: 'green',
    multiplier: 0.88,
    adjustmentPercent: -12,
  },
};

export function resolveSeasonFromDate(travelDate: string): SafariSeasonId {
  const match = /^\d{4}-(\d{2})-(\d{2})$/.exec(travelDate.trim());
  if (!match) return 'shoulder';

  const month = Number(match[1]);
  const day = Number(match[2]);

  // Peak Migration (Jul–Oct) & Festive Holiday Window (Dec 20 – Jan 5)
  if (month >= 7 && month <= 10) return 'peak';
  if ((month === 12 && day >= 20) || (month === 1 && day <= 5)) return 'peak';

  // Green / Emerald Season (Apr–Jun)
  if (month >= 4 && month <= 6) return 'green';

  return 'shoulder';
}

export function getResidencyRule(tier: ResidencyTier): ResidencyRule {
  return RESIDENCY_RULES[tier] ?? RESIDENCY_RULES['non-resident'];
}

export function getSeasonRule(seasonId: SafariSeasonId): SeasonRule {
  return SEASON_RULES[seasonId] ?? SEASON_RULES.shoulder;
}

export interface DetailedPricingInput {
  priceUsd: number;
  privateUpgradePerGuestUsd: number;
  adults: number;
  children: number;
  residencyTier: ResidencyTier;
  travelDate: string;
  seasonOverride?: SafariSeasonId | 'auto';
  roomPreference: RoomPreference;
}

export interface DetailedPricingResult {
  adults: number;
  children: number;
  totalTravelers: number;
  residencyTier: ResidencyTier;
  residencyDiscountPercent: number;
  seasonId: SafariSeasonId;
  seasonAdjustmentPercent: number;
  standardAdultUnitUsd: number;
  effectiveAdultUnitUsd: number;
  effectiveChildUnitUsd: number;
  adultSubtotalUsd: number;
  childSubtotalUsd: number;
  residencySavingsUsd: number;
  seasonAdjustmentUsd: number;
  roomUpgradeUsd: number;
  totalUsd: number;
  depositUsd: number;
}

export function calculateDetailedSafariPricing(
  input: DetailedPricingInput
): DetailedPricingResult {
  const adults = Math.max(1, Math.min(20, Math.floor(input.adults || 1)));
  const children = Math.max(0, Math.min(10, Math.floor(input.children || 0)));
  const totalTravelers = adults + children;

  const residencyRule = getResidencyRule(input.residencyTier);
  const seasonId: SafariSeasonId =
    input.seasonOverride && input.seasonOverride !== 'auto'
      ? input.seasonOverride
      : resolveSeasonFromDate(input.travelDate);
  const seasonRule = getSeasonRule(seasonId);

  const standardAdultUnitUsd = Math.max(0, Math.round(input.priceUsd));
  const effectiveAdultUnitUsd = Math.round(
    standardAdultUnitUsd * residencyRule.multiplier * seasonRule.multiplier
  );
  const effectiveChildUnitUsd = Math.round(
    effectiveAdultUnitUsd * CHILD_RATE_MULTIPLIER
  );

  // Reference standard unadjusted package cost (with 60% child rate) for clear breakdown
  const unadjustedAdultsUsd = standardAdultUnitUsd * adults;
  const unadjustedChildrenUsd =
    Math.round(standardAdultUnitUsd * CHILD_RATE_MULTIPLIER) * children;
  const unadjustedBaseUsd = unadjustedAdultsUsd + unadjustedChildrenUsd;

  // Step 1: Residency adjustment on base
  const afterResidencyAdultsUsd =
    Math.round(standardAdultUnitUsd * residencyRule.multiplier) * adults;
  const afterResidencyChildrenUsd =
    Math.round(standardAdultUnitUsd * residencyRule.multiplier * CHILD_RATE_MULTIPLIER) *
    children;
  const afterResidencyBaseUsd = afterResidencyAdultsUsd + afterResidencyChildrenUsd;
  const residencySavingsUsd = Math.max(0, unadjustedBaseUsd - afterResidencyBaseUsd);

  // Step 2: Final package subtotals incorporating season
  const adultSubtotalUsd = effectiveAdultUnitUsd * adults;
  const childSubtotalUsd = effectiveChildUnitUsd * children;
  const packageSubtotalUsd = adultSubtotalUsd + childSubtotalUsd;
  const seasonAdjustmentUsd = packageSubtotalUsd - afterResidencyBaseUsd;

  // Step 3: Room upgrade (children share family tent/room at 60% upgrade or adult full upgrade)
  const roomUpgradeUsd =
    input.roomPreference === 'private'
      ? Math.round(
          input.privateUpgradePerGuestUsd *
            (adults + children * CHILD_RATE_MULTIPLIER)
        )
      : 0;

  const totalUsd = Math.max(0, packageSubtotalUsd + roomUpgradeUsd);
  const depositUsd = Math.round(totalUsd * 0.3);

  return {
    adults,
    children,
    totalTravelers,
    residencyTier: residencyRule.id,
    residencyDiscountPercent: residencyRule.discountPercent,
    seasonId,
    seasonAdjustmentPercent: seasonRule.adjustmentPercent,
    standardAdultUnitUsd,
    effectiveAdultUnitUsd,
    effectiveChildUnitUsd,
    adultSubtotalUsd,
    childSubtotalUsd,
    residencySavingsUsd,
    seasonAdjustmentUsd,
    roomUpgradeUsd,
    totalUsd,
    depositUsd,
  };
}

export interface PricingCopy {
  sectionTitle: string;
  residencyLabel: string;
  residencyOptions: Record<
    ResidencyTier,
    { label: string; shortNote: string }
  >;
  adultsLabel: string;
  childrenLabel: string;
  childrenHint: string;
  seasonLabel: string;
  seasonAutoPrefix: string;
  seasonAutoOption: string;
  seasonOptions: Record<
    SafariSeasonId,
    { label: string; windowHint: string; badge: string }
  >;
  breakdownTitle: string;
  adultsLine: (count: number, unit: string) => string;
  childrenLine: (count: number, unit: string) => string;
  residencySavingsLine: (pct: number) => string;
  seasonLine: (label: string, pct: number) => string;
  privateRoomLine: string;
}

const PRICING_COPY: Record<LanguageCode, PricingCopy> = {
  en: {
    sectionTitle: 'Residency, Child & Seasonal Rate Calculator',
    residencyLabel: 'Park Fee & Residency Status',
    residencyOptions: {
      'non-resident': {
        label: 'Non-Resident (International)',
        shortNote: 'Standard KWS / TANAPA international park fees',
      },
      'ea-resident': {
        label: 'East African Resident (-18%)',
        shortNote: 'Valid Kenya / TZ / UG / RW work or resident permit',
      },
      'kenyan-citizen': {
        label: 'Kenyan Citizen (-28%)',
        shortNote: 'National ID / Kenyan passport resident park tariffs',
      },
    },
    adultsLabel: 'Adults (12+ yrs)',
    childrenLabel: 'Children (3–11 yrs · 40% off)',
    childrenHint: 'Under 3 yrs travel free sharing with parents',
    seasonLabel: 'Travel Season',
    seasonAutoPrefix: 'Auto from date',
    seasonAutoOption: 'Auto-detect from travel date',
    seasonOptions: {
      peak: {
        label: 'Peak Season (+15%)',
        windowHint: 'Jul–Oct Migration & Dec 20–Jan 5 Festive',
        badge: 'Peak +15%',
      },
      shoulder: {
        label: 'Standard Season (Base)',
        windowHint: 'Jan 6–Mar & Nov–Dec 19 Dry Windows',
        badge: 'Standard Rate',
      },
      green: {
        label: 'Green Season (-12%)',
        windowHint: 'Apr–Jun Lush Plains & Value Rates',
        badge: 'Green -12%',
      },
    },
    breakdownTitle: 'Live Rate Breakdown',
    adultsLine: (count, unit) => `${count} Adult${count === 1 ? '' : 's'} × ${unit}`,
    childrenLine: (count, unit) => `${count} Child${count === 1 ? '' : 'ren'} × ${unit} (60%)`,
    residencySavingsLine: (pct) => `Resident / Citizen Park Fee Savings (-${pct}%)`,
    seasonLine: (label, pct) =>
      `${label}${pct > 0 ? ` (+${pct}%)` : pct < 0 ? ` (${pct}%)` : ''}`,
    privateRoomLine: 'Private Tent / Room Upgrade',
  },
  sw: {
    sectionTitle: 'Kikokotoo cha Bei: Ukaazi, Watoto & Msimu',
    residencyLabel: 'Hali ya Ukaazi & Ada za Mbuga',
    residencyOptions: {
      'non-resident': {
        label: 'Mgeni wa Kimataifa (Non-Resident)',
        shortNote: 'Ada za kawaida za kimataifa za KWS / TANAPA',
      },
      'ea-resident': {
        label: 'Mkaazi wa Afrika Mashariki (-18%)',
        shortNote: 'Kwa wenye kibali halali cha ukaazi Afrika Mashariki',
      },
      'kenyan-citizen': {
        label: 'Mkenya / Mwananchi (-28%)',
        shortNote: 'Ada za mbuga za wananchi (Kitambulisho / Pasipoti)',
      },
    },
    adultsLabel: 'Watu Wazima (miaka 12+)',
    childrenLabel: 'Watoto (miaka 3–11 · punguzo 40%)',
    childrenHint: 'Watoto chini ya miaka 3 husafiri bure na wazazi',
    seasonLabel: 'Msimu wa Safari',
    seasonAutoPrefix: 'Kulingana na tarehe',
    seasonAutoOption: 'Chagua kiotomatiki kwa tarehe',
    seasonOptions: {
      peak: {
        label: 'Msimu wa Kilele (+15%)',
        windowHint: 'Jul–Okt Uhamiaji & Des 20–Jan 5 Sikukuu',
        badge: 'Kilele +15%',
      },
      shoulder: {
        label: 'Msimu wa Kawaida (Bei ya Msingi)',
        windowHint: 'Jan 6–Mac & Nov–Des 19',
        badge: 'Kawaida',
      },
      green: {
        label: 'Msimu wa Kijani (-12%)',
        windowHint: 'Apr–Jun Mandhari ya Kijani & Punguzo',
        badge: 'Kijani -12%',
      },
    },
    breakdownTitle: 'Mchanganuo wa Bei',
    adultsLine: (count, unit) => `Watu wazima ${count} × ${unit}`,
    childrenLine: (count, unit) => `Watoto ${count} × ${unit} (60%)`,
    residencySavingsLine: (pct) => `Punguzo la Ada ya Ukaazi (-${pct}%)`,
    seasonLine: (label, pct) =>
      `${label}${pct > 0 ? ` (+${pct}%)` : pct < 0 ? ` (${pct}%)` : ''}`,
    privateRoomLine: 'Nyongeza ya Chumba Binafsi',
  },
  fr: {
    sectionTitle: 'Calculateur Résident, Enfant & Saison',
    residencyLabel: 'Statut de Résidence & Droits d’Entrée',
    residencyOptions: {
      'non-resident': {
        label: 'Non-Résident (International)',
        shortNote: 'Tarifs parcs KWS / TANAPA internationaux standard',
      },
      'ea-resident': {
        label: 'Résident Afrique de l’Est (-18 %)',
        shortNote: 'Permis de résidence / travail EAC requis',
      },
      'kenyan-citizen': {
        label: 'Citoyen Kenyan (-28 %)',
        shortNote: 'Tarifs parcs citoyens (carte nationale / passeport)',
      },
    },
    adultsLabel: 'Adultes (12 ans +)',
    childrenLabel: 'Enfants (3–11 ans · -40 %)',
    childrenHint: 'Gratuit pour les moins de 3 ans avec les parents',
    seasonLabel: 'Saison Touristique',
    seasonAutoPrefix: 'Selon la date',
    seasonAutoOption: 'Détection automatique par date',
    seasonOptions: {
      peak: {
        label: 'Haute Saison (+15 %)',
        windowHint: 'Juil–Oct Migration & 20 Déc–5 Jan Fêtes',
        badge: 'Haute +15 %',
      },
      shoulder: {
        label: 'Saison Standard (Base)',
        windowHint: '6 Jan–Mars & Nov–19 Déc',
        badge: 'Standard',
      },
      green: {
        label: 'Saison Verte (-12 %)',
        windowHint: 'Avr–Juin Plaines Verdoyantes & Tarifs Doux',
        badge: 'Verte -12 %',
      },
    },
    breakdownTitle: 'Détail du Tarif en Direct',
    adultsLine: (count, unit) => `${count} Adulte${count > 1 ? 's' : ''} × ${unit}`,
    childrenLine: (count, unit) => `${count} Enfant${count > 1 ? 's' : ''} × ${unit} (60 %)`,
    residencySavingsLine: (pct) => `Remise Résident / Citoyen (-${pct} %)`,
    seasonLine: (label, pct) =>
      `${label}${pct > 0 ? ` (+${pct} %)` : pct < 0 ? ` (${pct} %)` : ''}`,
    privateRoomLine: 'Supplément Tente / Chambre Privée',
  },
  de: {
    sectionTitle: 'Rechner für Status, Kinder & Saison',
    residencyLabel: 'Aufenthaltsstatus & Parkgebühren',
    residencyOptions: {
      'non-resident': {
        label: 'Nicht-Resident (International)',
        shortNote: 'Reguläre internationale KWS- / TANAPA-Parkgebühren',
      },
      'ea-resident': {
        label: 'Ostafrika-Resident (-18 %)',
        shortNote: 'Gültige EAC-Aufenthalts- oder Arbeitsgenehmigung',
      },
      'kenyan-citizen': {
        label: 'Kenianischer Staatsbürger (-28 %)',
        shortNote: 'Bürger-Parktarife (Ausweis / Reisepass)',
      },
    },
    adultsLabel: 'Erwachsene (ab 12 J.)',
    childrenLabel: 'Kinder (3–11 J. · 40 % Rabatt)',
    childrenHint: 'Unter 3 Jahren kostenfrei im Zimmer der Eltern',
    seasonLabel: 'Reisesaison',
    seasonAutoPrefix: 'Automatisch nach Datum',
    seasonAutoOption: 'Automatisch nach Reisedatum',
    seasonOptions: {
      peak: {
        label: 'Hauptsaison (+15 %)',
        windowHint: 'Jul–Okt Migration & 20. Dez–5. Jan Festtage',
        badge: 'Peak +15 %',
      },
      shoulder: {
        label: 'Normalsaison (Basis)',
        windowHint: '6. Jan–Mär & Nov–19. Dez',
        badge: 'Standard',
      },
      green: {
        label: 'Nebensaison (-12 %)',
        windowHint: 'Apr–Jun Grüne Savanne & Sparpreise',
        badge: 'Green -12 %',
      },
    },
    breakdownTitle: 'Live-Preisaufschlüsselung',
    adultsLine: (count, unit) => `${count} Erwachsene × ${unit}`,
    childrenLine: (count, unit) => `${count} Kind${count === 1 ? '' : 'er'} × ${unit} (60 %)`,
    residencySavingsLine: (pct) => `Resident- / Bürger-Ersparnis (-${pct} %)`,
    seasonLine: (label, pct) =>
      `${label}${pct > 0 ? ` (+${pct} %)` : pct < 0 ? ` (${pct} %)` : ''}`,
    privateRoomLine: 'Einzelzimmer- / Privatzelt-Zuschlag',
  },
};

export function getPricingLabels(language: LanguageCode = 'en'): PricingCopy {
  return PRICING_COPY[language] ?? PRICING_COPY.en;
}
