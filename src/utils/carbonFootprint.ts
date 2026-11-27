export type TransportEmissionMode = 'standard' | 'sgr-eco';

export interface PackageEmissionProfile {
  packageId: string;
  safariRoadKm: number;
  flightTransitKm: number;
  sgrEligible: boolean;
  sgrRailKm: number;
  nights: number;
  solarCampShare: number; // 0..1 fraction using solar/eco lodges
}

export interface EcoOffsetOption {
  id: 'mara-reforestation' | 'wasini-mangrove-reef' | 'tsavo-solar-water';
  kgOffsetPerUnit: number;
  costUsdPerUnit: number;
}

export const EAST_AFRICA_ECO_OFFSETS: EcoOffsetOption[] = [
  {
    id: 'mara-reforestation',
    kgOffsetPerUnit: 250,
    costUsdPerUnit: 12,
  },
  {
    id: 'wasini-mangrove-reef',
    kgOffsetPerUnit: 180,
    costUsdPerUnit: 9,
  },
  {
    id: 'tsavo-solar-water',
    kgOffsetPerUnit: 320,
    costUsdPerUnit: 15,
  },
];

export const PACKAGE_EMISSION_PROFILES: Record<string, PackageEmissionProfile> = {
  'serengeti-tanzania': {
    packageId: 'serengeti-tanzania',
    safariRoadKm: 640,
    flightTransitKm: 0,
    sgrEligible: false,
    sgrRailKm: 0,
    nights: 4,
    solarCampShare: 0.75,
  },
  'kenya-tanzania-combo': {
    packageId: 'kenya-tanzania-combo',
    safariRoadKm: 1120,
    flightTransitKm: 420,
    sgrEligible: false,
    sgrRailKm: 0,
    nights: 7,
    solarCampShare: 0.7,
  },
  'coastal-explorer': {
    packageId: 'coastal-explorer',
    safariRoadKm: 240,
    flightTransitKm: 440,
    sgrEligible: true,
    sgrRailKm: 485,
    nights: 3,
    solarCampShare: 0.5,
  },
  'bush-safari': {
    packageId: 'bush-safari',
    safariRoadKm: 720,
    flightTransitKm: 0,
    sgrEligible: true,
    sgrRailKm: 320,
    nights: 3,
    solarCampShare: 0.65,
  },
  'bush-beach-combo': {
    packageId: 'bush-beach-combo',
    safariRoadKm: 560,
    flightTransitKm: 460,
    sgrEligible: true,
    sgrRailKm: 485,
    nights: 5,
    solarCampShare: 0.7,
  },
  'christmas-package': {
    packageId: 'christmas-package',
    safariRoadKm: 520,
    flightTransitKm: 440,
    sgrEligible: true,
    sgrRailKm: 485,
    nights: 7,
    solarCampShare: 0.6,
  },
  'new-year-package': {
    packageId: 'new-year-package',
    safariRoadKm: 460,
    flightTransitKm: 440,
    sgrEligible: true,
    sgrRailKm: 485,
    nights: 6,
    solarCampShare: 0.6,
  },
};

export interface CarbonFootprintEstimate {
  packageId: string;
  travelers: number;
  transportMode: TransportEmissionMode;
  sgrEligible: boolean;
  safariDriveKg: number;
  transitKg: number;
  lodgingKg: number;
  grossTotalKg: number;
  perGuestKg: number;
  sgrSavingsKg: number;
  selectedOffsetKg: number;
  selectedOffsetCostUsd: number;
  netRemainingKg: number;
  treesEquivalent: number;
  ecoRating: 'low' | 'balanced' | 'high-transit';
}

// Factors (kg CO2e):
// - Shared 4x4 safari cruiser ~ 0.14 kg CO2e per passenger-km
// - Domestic regional flight ~ 0.24 kg CO2e per passenger-km
// - Madaraka Express SGR rail ~ 0.041 kg CO2e per passenger-km
// - Eco / solar safari lodge ~ 11 kg CO2e/night; standard lodge ~ 19 kg CO2e/night
export function calculatePackageCarbonFootprint(params: {
  packageId: string;
  travelers: number;
  transportMode: TransportEmissionMode;
  selectedOffsetIds?: string[];
}): CarbonFootprintEstimate {
  const profile =
    PACKAGE_EMISSION_PROFILES[params.packageId] ??
    PACKAGE_EMISSION_PROFILES['bush-beach-combo'];
  const travelers = Math.max(1, Math.min(20, Math.floor(params.travelers || 1)));
  const useSgr = params.transportMode === 'sgr-eco' && profile.sgrEligible;

  const roadPerGuestKg = profile.safariRoadKm * 0.14;
  const standardFlightPerGuestKg = profile.flightTransitKm * 0.24;
  const activeTransitPerGuestKg = useSgr
    ? profile.sgrRailKm * 0.041
    : standardFlightPerGuestKg;
  const nightRateKg = 19 - profile.solarCampShare * 8;
  const lodgingPerGuestKg = profile.nights * nightRateKg;

  const safariDriveKg = Math.round(roadPerGuestKg * travelers);
  const transitKg = Math.round(activeTransitPerGuestKg * travelers);
  const lodgingKg = Math.round(lodgingPerGuestKg * travelers);
  const grossTotalKg = safariDriveKg + transitKg + lodgingKg;
  const perGuestKg = Math.round(grossTotalKg / travelers);

  const standardTotalKg =
    Math.round(roadPerGuestKg * travelers) +
    Math.round(standardFlightPerGuestKg * travelers) +
    lodgingKg;
  const sgrTotalIfUsed =
    Math.round(roadPerGuestKg * travelers) +
    Math.round(profile.sgrRailKm * 0.041 * travelers) +
    lodgingKg;
  const sgrSavingsKg = profile.sgrEligible
    ? Math.max(0, standardTotalKg - sgrTotalIfUsed)
    : 0;

  const offsetSet = new Set(params.selectedOffsetIds ?? []);
  let selectedOffsetKg = 0;
  let selectedOffsetCostUsd = 0;
  for (const opt of EAST_AFRICA_ECO_OFFSETS) {
    if (offsetSet.has(opt.id)) {
      selectedOffsetKg += opt.kgOffsetPerUnit * travelers;
      selectedOffsetCostUsd += opt.costUsdPerUnit * travelers;
    }
  }

  const netRemainingKg = Math.max(0, grossTotalKg - selectedOffsetKg);
  const treesEquivalent = Math.max(1, Math.round(grossTotalKg / 22));
  const ecoRating: CarbonFootprintEstimate['ecoRating'] =
    perGuestKg <= 165 ? 'low' : perGuestKg <= 260 ? 'balanced' : 'high-transit';

  return {
    packageId: profile.packageId,
    travelers,
    transportMode: useSgr ? 'sgr-eco' : 'standard',
    sgrEligible: profile.sgrEligible,
    safariDriveKg,
    transitKg,
    lodgingKg,
    grossTotalKg,
    perGuestKg,
    sgrSavingsKg,
    selectedOffsetKg,
    selectedOffsetCostUsd,
    netRemainingKg,
    treesEquivalent,
    ecoRating,
  };
}
