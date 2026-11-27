import { TOUR_PACKAGES, type TourPackage } from '../data/tours.ts';
import type {
  DriverRosterEntry,
  PackageRateEntry,
  RatesFleetConfig,
  VehicleRosterEntry,
} from '../server/safariAgentTypes.ts';
import { DEFAULT_CURRENCY_RATES, type CurrencyRateMap } from './currency.ts';
import type { RoomPreference } from './travelLogic.ts';

export const RATES_FLEET_STORAGE_KEY = 'cradle_trails_rates_fleet_v1';
export const DEFAULT_USD_TO_KES_RATE = 130;
export const DEFAULT_DEPOSIT_PERCENT = 30;
export const OFFICIAL_COMPANY_NAME = 'Cradle and Trails Tours Ltd';

export function buildDefaultPackageRates(): PackageRateEntry[] {
  return TOUR_PACKAGES.map((pkg) => ({
    id: pkg.id,
    title: pkg.title,
    durationLabel: pkg.durationLabel,
    category: pkg.category,
    priceUsd: pkg.priceUsd,
    privateUpgradePerGuestUsd: pkg.privateUpgradePerGuestUsd,
    isActive: true,
  }));
}

export const DEFAULT_DRIVER_ROSTER: DriverRosterEntry[] = [
  {
    id: 'drv-hassan',
    name: 'Hassan Mwangi',
    phone: '+254 722 418 902',
    languages: 'English · Kiswahili',
    licenseBadge: 'KPSGA Gold · Cross-Border TZ/KE',
    isActive: true,
  },
  {
    id: 'drv-samuel',
    name: 'Samuel ole Leteipa',
    phone: '+254 714 883 210',
    languages: 'English · Maa · Kiswahili',
    licenseBadge: 'KPSGA Silver · Mara & Serengeti',
    isActive: true,
  },
  {
    id: 'drv-grace',
    name: 'Grace Wanjiku',
    phone: '+254 733 509 441',
    languages: 'English · French · Kiswahili',
    licenseBadge: 'KPSGA Silver · Amboseli & Tsavo',
    isActive: true,
  },
  {
    id: 'drv-bakari',
    name: 'Bakari Juma',
    phone: '+254 799 558 380',
    languages: 'English · German · Kiswahili',
    licenseBadge: 'Coastal Ops · MBA / SGR / Diani',
    isActive: true,
  },
];

export const DEFAULT_VEHICLE_ROSTER: VehicleRosterEntry[] = [
  {
    id: 'veh-cruiser-1',
    label: '4x4 Safari Land Cruiser (Pop-Up Roof) · KDL 814G',
    plate: 'KDL 814G',
    capacity: 6,
    vehicleType: '4x4 Safari Land Cruiser (Pop-Up Roof)',
    isActive: true,
  },
  {
    id: 'veh-cruiser-2',
    label: '4x4 Extended Land Cruiser (7-Seater) · KDM 392P',
    plate: 'KDM 392P',
    capacity: 7,
    vehicleType: '4x4 Extended Land Cruiser (7-Seater)',
    isActive: true,
  },
  {
    id: 'veh-tourvan-1',
    label: 'Tour Van 4WD (Pop-Up Roof) · KDK 510M',
    plate: 'KDK 510M',
    capacity: 8,
    vehicleType: 'Tour Van 4WD (Pop-Up Roof)',
    isActive: true,
  },
  {
    id: 'veh-transfer-1',
    label: 'Executive Airport / SGR Transfer Van · KDJ 204T',
    plate: 'KDJ 204T',
    capacity: 7,
    vehicleType: 'Executive Airport / SGR Transfer Van',
    isActive: true,
  },
];

export function createDefaultRatesFleetConfig(): RatesFleetConfig {
  return {
    companyName: OFFICIAL_COMPANY_NAME,
    usdToKesRate: DEFAULT_USD_TO_KES_RATE,
    depositPercent: DEFAULT_DEPOSIT_PERCENT,
    packageRates: buildDefaultPackageRates(),
    drivers: DEFAULT_DRIVER_ROSTER.map((d) => ({ ...d })),
    vehicles: DEFAULT_VEHICLE_ROSTER.map((v) => ({ ...v })),
    updatedAt: new Date().toISOString(),
  };
}

export function sanitizeUsdToKesRate(raw: unknown): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num) || num < 20 || num > 1000) {
    return DEFAULT_USD_TO_KES_RATE;
  }
  return Math.round(num * 100) / 100;
}

export function sanitizeDepositPercent(raw: unknown): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num) || num < 5 || num > 100) {
    return DEFAULT_DEPOSIT_PERCENT;
  }
  return Math.round(num);
}

export function sanitizeRatesFleetConfig(raw: unknown): RatesFleetConfig {
  const defaults = createDefaultRatesFleetConfig();
  if (!raw || typeof raw !== 'object') return defaults;

  const obj = raw as Record<string, unknown>;
  const usdToKesRate = sanitizeUsdToKesRate(obj.usdToKesRate);
  const depositPercent = sanitizeDepositPercent(obj.depositPercent);

  const defaultPkgMap = new Map(
    defaults.packageRates.map((p) => [p.id, p] as const)
  );
  const rawPackages = Array.isArray(obj.packageRates) ? obj.packageRates : [];
  const mergedPkgMap = new Map<string, PackageRateEntry>(defaultPkgMap);

  for (const item of rawPackages) {
    if (!item || typeof item !== 'object') continue;
    const p = item as Record<string, unknown>;
    const id = typeof p.id === 'string' ? p.id.trim() : '';
    const base = defaultPkgMap.get(id);
    if (!base) continue;
    const priceUsd =
      typeof p.priceUsd === 'number' && Number.isFinite(p.priceUsd) && p.priceUsd >= 20
        ? Math.round(p.priceUsd)
        : base.priceUsd;
    const privateUpgradePerGuestUsd =
      typeof p.privateUpgradePerGuestUsd === 'number' &&
      Number.isFinite(p.privateUpgradePerGuestUsd) &&
      p.privateUpgradePerGuestUsd >= 0
        ? Math.round(p.privateUpgradePerGuestUsd)
        : base.privateUpgradePerGuestUsd;
    mergedPkgMap.set(id, {
      ...base,
      priceUsd,
      privateUpgradePerGuestUsd,
      isActive: typeof p.isActive === 'boolean' ? p.isActive : true,
    });
  }

  let drivers: DriverRosterEntry[] = defaults.drivers;
  if (Array.isArray(obj.drivers)) {
    const parsedDrivers: DriverRosterEntry[] = [];
    for (const item of obj.drivers.slice(0, 40)) {
      if (!item || typeof item !== 'object') continue;
      const d = item as Record<string, unknown>;
      const name = typeof d.name === 'string' ? d.name.trim() : '';
      if (!name) continue;
      parsedDrivers.push({
        id:
          typeof d.id === 'string' && d.id.trim()
            ? d.id.trim()
            : `drv-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        name: name.slice(0, 80),
        phone:
          typeof d.phone === 'string' ? d.phone.trim().slice(0, 32) : '+254 799 558 380',
        languages:
          typeof d.languages === 'string' && d.languages.trim()
            ? d.languages.trim().slice(0, 80)
            : 'English · Kiswahili',
        licenseBadge:
          typeof d.licenseBadge === 'string' && d.licenseBadge.trim()
            ? d.licenseBadge.trim().slice(0, 80)
            : 'KPSGA Safari Guide',
        isActive: typeof d.isActive === 'boolean' ? d.isActive : true,
      });
    }
    if (parsedDrivers.length > 0) {
      drivers = parsedDrivers;
    }
  }

  let vehicles: VehicleRosterEntry[] = defaults.vehicles;
  if (Array.isArray(obj.vehicles)) {
    const parsedVehicles: VehicleRosterEntry[] = [];
    for (const item of obj.vehicles.slice(0, 40)) {
      if (!item || typeof item !== 'object') continue;
      const v = item as Record<string, unknown>;
      const label = typeof v.label === 'string' ? v.label.trim() : '';
      if (!label) continue;
      const capacityRaw = typeof v.capacity === 'number' ? v.capacity : Number(v.capacity);
      parsedVehicles.push({
        id:
          typeof v.id === 'string' && v.id.trim()
            ? v.id.trim()
            : `veh-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        label: label.slice(0, 100),
        plate:
          typeof v.plate === 'string' ? v.plate.trim().toUpperCase().slice(0, 20) : '',
        capacity:
          Number.isFinite(capacityRaw) && capacityRaw >= 1 && capacityRaw <= 40
            ? Math.round(capacityRaw)
            : 6,
        vehicleType:
          typeof v.vehicleType === 'string' && v.vehicleType.trim()
            ? v.vehicleType.trim().slice(0, 80)
            : label.slice(0, 80),
        isActive: typeof v.isActive === 'boolean' ? v.isActive : true,
      });
    }
    if (parsedVehicles.length > 0) {
      vehicles = parsedVehicles;
    }
  }

  return {
    companyName: OFFICIAL_COMPANY_NAME,
    usdToKesRate,
    depositPercent,
    packageRates: Array.from(mergedPkgMap.values()),
    drivers,
    vehicles,
    updatedAt:
      typeof obj.updatedAt === 'string' && obj.updatedAt.trim()
        ? obj.updatedAt.trim()
        : new Date().toISOString(),
  };
}

export function buildCurrencyRatesFromKes(usdToKesRate: number): CurrencyRateMap {
  return {
    ...DEFAULT_CURRENCY_RATES,
    KES: sanitizeUsdToKesRate(usdToKesRate),
  };
}

export function applyRatesToPackages(
  packages: TourPackage[],
  config: RatesFleetConfig
): TourPackage[] {
  const byId = new Map(config.packageRates.map((p) => [p.id, p] as const));
  return packages.map((pkg) => {
    const entry = byId.get(pkg.id);
    if (!entry) return pkg;
    return {
      ...pkg,
      priceUsd: entry.priceUsd,
      privateUpgradePerGuestUsd: entry.privateUpgradePerGuestUsd,
      appsScriptKey: `${pkg.title.replace('&', '+').replace(',', '')} - $${entry.priceUsd}`,
    };
  });
}

export interface RateFinancialBreakdown {
  totalUsd: number;
  totalKes: number;
  depositUsd: number;
  depositKes: number;
  balanceDueUsd: number;
  balanceDueKes: number;
  exchangeRateKes: number;
  promoApplied: boolean;
}

export function calculateRateFinancials(params: {
  unitPriceUsd: number;
  privateUpgradePerGuestUsd: number;
  travelers: number;
  roomPreference: RoomPreference;
  promoCode?: string;
  usdToKesRate?: number;
  depositPercent?: number;
  customDepositUsd?: number | null;
}): RateFinancialBreakdown {
  const safeRate = sanitizeUsdToKesRate(params.usdToKesRate);
  const safeDepositPct = sanitizeDepositPercent(params.depositPercent);
  const safeGuests = Math.max(1, Math.min(20, Math.round(params.travelers || 1)));
  const unitUsd = Math.max(0, Math.round(params.unitPriceUsd || 0));
  const privPerGuest =
    params.roomPreference === 'private'
      ? Math.max(0, Math.round(params.privateUpgradePerGuestUsd || 0))
      : 0;

  const subtotalUsd = (unitUsd + privPerGuest) * safeGuests;
  const promoApplied = params.promoCode?.trim().toUpperCase() === 'CRADLE10';
  const totalUsd = promoApplied ? Math.round(subtotalUsd * 0.9) : subtotalUsd;

  const hasCustomDeposit =
    typeof params.customDepositUsd === 'number' &&
    Number.isFinite(params.customDepositUsd) &&
    params.customDepositUsd >= 0;

  const depositUsd = hasCustomDeposit
    ? Math.min(totalUsd, Math.round(params.customDepositUsd!))
    : Math.round((totalUsd * safeDepositPct) / 100);
  const balanceDueUsd = Math.max(0, totalUsd - depositUsd);

  const totalKes = Math.round(totalUsd * safeRate);
  const depositKes = Math.round(depositUsd * safeRate);
  const balanceDueKes = Math.max(0, totalKes - depositKes);

  return {
    totalUsd,
    totalKes,
    depositUsd,
    depositKes,
    balanceDueUsd,
    balanceDueKes,
    exchangeRateKes: safeRate,
    promoApplied,
  };
}

export function formatKesAmount(amountKes: number): string {
  const safe = Number.isFinite(amountKes) ? Math.round(amountKes) : 0;
  return `KES ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(safe)}`;
}

export function formatUsdAmount(amountUsd: number): string {
  const safe = Number.isFinite(amountUsd) ? Math.round(amountUsd) : 0;
  return `$${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(safe)}`;
}

export function formatUsdAndKes(
  amountUsd: number,
  usdToKesRate: number = DEFAULT_USD_TO_KES_RATE
): string {
  const safeUsd = Number.isFinite(amountUsd) ? Math.round(amountUsd) : 0;
  const safeRate = sanitizeUsdToKesRate(usdToKesRate);
  return `${formatUsdAmount(safeUsd)} · ${formatKesAmount(Math.round(safeUsd * safeRate))}`;
}

export function getActiveDriverLabels(config: RatesFleetConfig): string[] {
  return config.drivers
    .filter((d) => d.isActive)
    .map((d) => `${d.name} (${d.licenseBadge})`);
}

export function getActiveVehicleLabels(config: RatesFleetConfig): string[] {
  return config.vehicles.filter((v) => v.isActive).map((v) => v.label);
}
