import { jsPDF } from 'jspdf';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  TOUR_PACKAGES,
  type TourPackage,
} from '../data/tours';
import { getTranslations } from '../i18n/translations';
import type { LanguageCode } from './travelLogic';
import { resolveSeasonForDate, type SeasonProfileCode } from './weather';

export type PackingRegionTag =
  | 'kenya-safari'
  | 'tanzania-safari'
  | 'east-africa-coast'
  | 'cross-border';

export type PackingTraitTag =
  | 'bush-flight-15kg'
  | 'cold-dawn'
  | 'coastal-marine'
  | 'rain-season';

export type PackingCategoryId =
  | 'health-medical'
  | 'power-adapters'
  | 'documents-money'
  | 'safari-clothing'
  | 'coast-gear';

export interface PackagePackingMetadata {
  regions: PackingRegionTag[];
  traits: PackingTraitTag[];
  plugNoteKey: 'type-g-kenya-tz';
  malariaRiskLevel: 'moderate-high' | 'high-coastal-lowland';
}

export const PACKAGE_PACKING_PROFILE_MAP: Record<string, PackagePackingMetadata> = {
  'serengeti-tanzania': {
    regions: ['tanzania-safari', 'cross-border'],
    traits: ['bush-flight-15kg', 'cold-dawn'],
    plugNoteKey: 'type-g-kenya-tz',
    malariaRiskLevel: 'moderate-high',
  },
  'kenya-tanzania-combo': {
    regions: ['kenya-safari', 'tanzania-safari', 'cross-border'],
    traits: ['bush-flight-15kg', 'cold-dawn'],
    plugNoteKey: 'type-g-kenya-tz',
    malariaRiskLevel: 'moderate-high',
  },
  'coastal-explorer': {
    regions: ['east-africa-coast'],
    traits: ['coastal-marine'],
    plugNoteKey: 'type-g-kenya-tz',
    malariaRiskLevel: 'high-coastal-lowland',
  },
  'bush-safari': {
    regions: ['kenya-safari'],
    traits: ['bush-flight-15kg', 'cold-dawn'],
    plugNoteKey: 'type-g-kenya-tz',
    malariaRiskLevel: 'moderate-high',
  },
  'bush-beach-combo': {
    regions: ['kenya-safari', 'east-africa-coast'],
    traits: ['bush-flight-15kg', 'cold-dawn', 'coastal-marine'],
    plugNoteKey: 'type-g-kenya-tz',
    malariaRiskLevel: 'high-coastal-lowland',
  },
  'christmas-package': {
    regions: ['kenya-safari', 'east-africa-coast'],
    traits: ['cold-dawn', 'coastal-marine'],
    plugNoteKey: 'type-g-kenya-tz',
    malariaRiskLevel: 'high-coastal-lowland',
  },
  'new-year-package': {
    regions: ['kenya-safari', 'east-africa-coast'],
    traits: ['coastal-marine'],
    plugNoteKey: 'type-g-kenya-tz',
    malariaRiskLevel: 'high-coastal-lowland',
  },
};

export interface PackingCatalogItem {
  id: string;
  category: PackingCategoryId;
  mandatory: boolean;
  perGuest: boolean;
  universal?: boolean;
  matchRegions?: PackingRegionTag[];
  matchTraits?: PackingTraitTag[];
  title: string;
  reason: string;
  regionTagLabel: string;
}

export const PACKING_CATALOG_ITEMS: PackingCatalogItem[] = [
  // Health & Malaria Medication
  {
    id: 'pack-malaria-prophylaxis',
    category: 'health-medical',
    mandatory: true,
    perGuest: true,
    universal: true,
    title: 'Malaria Prophylaxis (e.g. Malarone / Doxycycline)',
    reason:
      'Prescribed anti-malarial medication for coastal Kenya (Diani, Mombasa, Wasini) and lowland reserve circuits (Mara, Amboseli, Tsavo, Serengeti). Start course as advised 1–2 days before arrival.',
    regionTagLabel: 'Kenya & Tanzania Risk Zones',
  },
  {
    id: 'pack-yellow-fever-card',
    category: 'health-medical',
    mandatory: true,
    perGuest: true,
    matchRegions: ['tanzania-safari', 'cross-border'],
    title: 'Yellow Fever International Vaccination Certificate',
    reason:
      'Strictly verified at Isebania, Namanga, and Kilimanjaro (JRO) ports when combining Kenya and Tanzania or arriving from endemic regions.',
    regionTagLabel: 'Tanzania & Border Crossing',
  },
  {
    id: 'pack-insect-repellent',
    category: 'health-medical',
    mandatory: true,
    perGuest: true,
    universal: true,
    title: '30–50% DEET or Picaridin Mosquito Repellent & After-Bite',
    reason:
      'Apply at dawn and dusk around tented camps and coastal evenings for dual malaria protection alongside treated camp mosquito nets.',
    regionTagLabel: 'Bush Camps & Coast Evenings',
  },
  {
    id: 'pack-travel-med-kit',
    category: 'health-medical',
    mandatory: false,
    perGuest: false,
    universal: true,
    title: 'Oral Rehydration Salts, Motion Relief & Personal Meds',
    reason:
      'Helps with full-day off-road game drives, Wasini dhow swells, and prescription medications kept in carry-on luggage.',
    regionTagLabel: '4x4 Tracks & Dhow Sailings',
  },
  {
    id: 'pack-reef-sunscreen',
    category: 'health-medical',
    mandatory: true,
    perGuest: true,
    universal: true,
    title: 'Reef-Safe SPF 50+ Sunscreen & SPF Lip Balm',
    reason:
      'Equatorial UV is intense at 1,500 m safari plateaus and along Diani/Kisite coral reefs—reef-safe formulas protect marine life.',
    regionTagLabel: 'Equatorial Sun & Marine Parks',
  },

  // Power, Adapters & Optics
  {
    id: 'pack-type-g-adapter',
    category: 'power-adapters',
    mandatory: true,
    perGuest: false,
    universal: true,
    title: 'Type G (3-Pin UK) Travel Plug Adapter · 240V / 50Hz',
    reason:
      'Both Kenya and Tanzania run on 240V / 50Hz using rectangular 3-pin Type G sockets across lodges, coastal resorts, and Nairobi/Arusha hotels.',
    regionTagLabel: 'Kenya & Tanzania Standard',
  },
  {
    id: 'pack-power-bank',
    category: 'power-adapters',
    mandatory: false,
    perGuest: true,
    universal: true,
    title: '10,000–20,000 mAh USB Power Bank & Multi-Port Charger',
    reason:
      'Essential backup during full-day Serengeti or Mara drives and bush camps with scheduled solar generator hours; keep lithium banks in carry-on.',
    regionTagLabel: 'Remote Bush Camps',
  },
  {
    id: 'pack-binoculars-camera',
    category: 'power-adapters',
    mandatory: false,
    perGuest: true,
    matchRegions: ['kenya-safari', 'tanzania-safari', 'cross-border'],
    title: 'Binoculars (8x42 / 10x42) & Dust-Sealed Camera Pouch',
    reason:
      'Spot tree-climbing lions, distant Kilimanjaro elephant herds, and Mara River crossings while shielding lenses from savanna dust.',
    regionTagLabel: 'Mara, Amboseli & Serengeti',
  },
  {
    id: 'pack-headlamp',
    category: 'power-adapters',
    mandatory: false,
    perGuest: true,
    matchRegions: ['kenya-safari', 'tanzania-safari', 'cross-border'],
    title: 'Compact Headlamp / Pocket Flashlight',
    reason:
      'Handy for evening walks with camp askaris (escorts) between tented rooms and dining decks after generator curfew.',
    regionTagLabel: 'Safari Tented Camps',
  },

  // Documents, Currency & Luggage Rules
  {
    id: 'pack-soft-duffel-15kg',
    category: 'documents-money',
    mandatory: true,
    perGuest: true,
    matchTraits: ['bush-flight-15kg'],
    title: '15 kg Soft-Sided Duffel Bag (No Hard-Shell Suitcases)',
    reason:
      'Bush flights (Wilson to Mara, Serengeti, or Ukunda) strictly limit checked bags to 15 kg in soft-sided bags that fit aircraft cargo pods.',
    regionTagLabel: 'Bush Flight Cargo Limit',
  },
  {
    id: 'pack-plastic-free-cubes',
    category: 'documents-money',
    mandatory: true,
    perGuest: false,
    universal: true,
    title: 'Reusable Cloth Compression Cubes (Zero Plastic Carrier Bags)',
    reason:
      'Single-use plastic carrier bags are strictly banned nationwide in both Kenya and Tanzania—use fabric packing cubes and canvas laundry bags.',
    regionTagLabel: 'Kenya & Tanzania Law',
  },
  {
    id: 'pack-visas-passports',
    category: 'documents-money',
    mandatory: true,
    perGuest: true,
    universal: true,
    title: '6-Month Valid Passport, Kenya eTA & Printed Confirmations',
    reason:
      'Carry physical printouts of your Kenya eTA (and Tanzania e-Visa if crossing to Serengeti) plus your Cradle & Trails lodge voucher.',
    regionTagLabel: 'Immigration & Park Gates',
  },
  {
    id: 'pack-crisp-usd-mpesa',
    category: 'documents-money',
    mandatory: true,
    perGuest: false,
    universal: true,
    title: 'Crisp USD Bills (Printed 2013+), M-Pesa & Backup Card',
    reason:
      'Undamaged 2013+ USD notes are essential for Tanzania border/park extras and guide gratuities; M-Pesa and Visa/Mastercard work widely in Kenya.',
    regionTagLabel: 'Border Fees & Tips',
  },

  // Apparel & Microclimate Layers
  {
    id: 'pack-warm-fleece',
    category: 'safari-clothing',
    mandatory: true,
    perGuest: true,
    matchTraits: ['cold-dawn'],
    title: 'Warm Fleece or Packable Down Jacket for 6:00 AM Drives',
    reason:
      'High-altitude plains (Maasai Mara 1,600 m, Serengeti 1,500 m, Amboseli) drop to 12–15°C at sunrise in open-roof 4x4 cruisers.',
    regionTagLabel: 'Highland Dawn Drives',
  },
  {
    id: 'pack-neutral-safari-wear',
    category: 'safari-clothing',
    mandatory: true,
    perGuest: true,
    matchRegions: ['kenya-safari', 'tanzania-safari', 'cross-border'],
    title: 'Khaki, Olive & Stone Layers (Avoid Bright Blue / Black)',
    reason:
      'Neutral earth tones blend naturally in wildlife reserves and avoid attracting tsetse flies in woodland pockets like Tarangire and Tsavo.',
    regionTagLabel: 'Bush & Tsetse Zones',
  },
  {
    id: 'pack-rain-shell',
    category: 'safari-clothing',
    mandatory: false,
    perGuest: true,
    matchTraits: ['rain-season'],
    title: 'Lightweight Breathable Rain Jacket & Pack Cover',
    reason:
      'Your selected travel month falls near East Africa’s green-season showers—a compact shell keeps early game drives and transfers dry.',
    regionTagLabel: 'Seasonal Rain Readiness',
  },
  {
    id: 'pack-sunhat-sunglasses',
    category: 'safari-clothing',
    mandatory: false,
    perGuest: true,
    universal: true,
    title: 'Wide-Brim Hat with Chin Cord & Polarized Sunglasses',
    reason:
      'Prevents your hat from blowing off open-top Land Cruisers and Wasini wooden dhows while cutting equatorial savanna glare.',
    regionTagLabel: 'Open-Roof & Ocean Glare',
  },

  // Coast & Marine Gear
  {
    id: 'pack-reef-water-shoes',
    category: 'coast-gear',
    mandatory: true,
    perGuest: true,
    matchTraits: ['coastal-marine'],
    title: 'Reef / Water Shoes & Quick-Dry Microfiber Towel',
    reason:
      'Protects feet on coral tidal flats, wooden dhow boarding at Wasini Island, and marine snorkeling reefs in Diani and Watamu.',
    regionTagLabel: 'Diani, Wasini & Watamu',
  },
  {
    id: 'pack-swimwear-resort',
    category: 'coast-gear',
    mandatory: true,
    perGuest: true,
    matchTraits: ['coastal-marine'],
    title: 'Swimwear, UV Rash Guard & Breezy Linen Evening Wear',
    reason:
      'Comfortable breathable attire for humid Indian Ocean afternoons (29–32°C) and Swahili coastal dinners.',
    regionTagLabel: 'Indian Ocean Coast',
  },
  {
    id: 'pack-waterproof-pouch',
    category: 'coast-gear',
    mandatory: false,
    perGuest: false,
    matchTraits: ['coastal-marine'],
    title: 'Waterproof Phone Pouch / 10L Dry Bag',
    reason:
      'Shields phones, passports, and cameras from ocean spray during Kisite-Mpunguti dolphin sailing and reef boat transfers.',
    regionTagLabel: 'Dhow & Snorkeling Trips',
  },
];

export interface CustomPackingItem {
  id: string;
  title: string;
  category: PackingCategoryId;
}

export interface SmartPackingProfile {
  isUsingDefaultPreview: boolean;
  selectedPackages: TourPackage[];
  activePackageIds: string[];
  regions: PackingRegionTag[];
  traits: PackingTraitTag[];
  season: SeasonProfileCode;
  requiresCrossBorderYellowFever: boolean;
  requiresBushFlight15Kg: boolean;
  includesCoastalMarine: boolean;
  includesColdDawnHighlands: boolean;
  malariaRiskLevel: 'moderate-high' | 'high-coastal-lowland';
}

export interface ResolvedPackingItem {
  id: string;
  category: PackingCategoryId;
  mandatory: boolean;
  perGuest: boolean;
  isCustom: boolean;
  title: string;
  reason: string;
  regionTagLabel: string;
  checked: boolean;
}

export interface SmartPackingPlan {
  profile: SmartPackingProfile;
  items: ResolvedPackingItem[];
  packedCount: number;
  totalCount: number;
  progressPercent: number;
  categoryCounts: Record<PackingCategoryId, { total: number; packed: number }>;
}

export const PACKING_CHECKED_STORAGE_KEY = 'cradle_trails_packing_checked';
export const PACKING_CUSTOM_STORAGE_KEY = 'cradle_trails_packing_custom';

export function resolveDestinationsProfile(params: {
  savedPackageIds: string[];
  travelDate?: string;
}): SmartPackingProfile {
  const pkgMap = new Map(TOUR_PACKAGES.map((p) => [p.id, p]));
  const selectedPackages: TourPackage[] = [];
  const seen = new Set<string>();

  for (const id of params.savedPackageIds) {
    if (seen.has(id)) continue;
    const matched = pkgMap.get(id);
    if (matched) {
      seen.add(id);
      selectedPackages.push(matched);
    }
  }

  const isUsingDefaultPreview = selectedPackages.length === 0;
  // When user hasn't shortlisted any package yet, tailor preview to our flagship Bush & Beach + Tanzania overview
  const effectivePackages = isUsingDefaultPreview
    ? [
        pkgMap.get('bush-beach-combo'),
        pkgMap.get('kenya-tanzania-combo'),
      ].filter((p): p is TourPackage => Boolean(p))
    : selectedPackages;

  const regionSet = new Set<PackingRegionTag>();
  const traitSet = new Set<PackingTraitTag>();
  let malariaRiskLevel: 'moderate-high' | 'high-coastal-lowland' = 'moderate-high';

  for (const pkg of effectivePackages) {
    const meta = PACKAGE_PACKING_PROFILE_MAP[pkg.id];
    if (!meta) continue;
    for (const r of meta.regions) regionSet.add(r);
    for (const t of meta.traits) traitSet.add(t);
    if (meta.malariaRiskLevel === 'high-coastal-lowland') {
      malariaRiskLevel = 'high-coastal-lowland';
    }
  }

  const season = resolveSeasonForDate(params.travelDate || '2026-12-20');
  if (season === 'short-rains' || season === 'long-rains') {
    traitSet.add('rain-season');
  }

  const regions = Array.from(regionSet);
  const traits = Array.from(traitSet);

  return {
    isUsingDefaultPreview,
    selectedPackages,
    activePackageIds: effectivePackages.map((p) => p.id),
    regions,
    traits,
    season,
    requiresCrossBorderYellowFever:
      regionSet.has('cross-border') || regionSet.has('tanzania-safari'),
    requiresBushFlight15Kg: traitSet.has('bush-flight-15kg'),
    includesCoastalMarine: traitSet.has('coastal-marine'),
    includesColdDawnHighlands: traitSet.has('cold-dawn'),
    malariaRiskLevel,
  };
}

export function itemMatchesProfile(
  item: PackingCatalogItem,
  profile: SmartPackingProfile
): boolean {
  if (item.universal) return true;
  const regionMatch =
    Array.isArray(item.matchRegions) &&
    item.matchRegions.some((r) => profile.regions.includes(r));
  const traitMatch =
    Array.isArray(item.matchTraits) &&
    item.matchTraits.some((t) => profile.traits.includes(t));
  return Boolean(regionMatch || traitMatch);
}

export function sanitizeCheckedPackingIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const id of raw) {
    if (typeof id === 'string' && id.trim().length > 0 && !seen.has(id)) {
      seen.add(id);
      clean.push(id.trim());
    }
  }
  return clean;
}

export function sanitizeCustomPackingItems(raw: unknown): CustomPackingItem[] {
  if (!Array.isArray(raw)) return [];
  const validCategories = new Set<PackingCategoryId>([
    'health-medical',
    'power-adapters',
    'documents-money',
    'safari-clothing',
    'coast-gear',
  ]);
  const seen = new Set<string>();
  const clean: CustomPackingItem[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id.trim() : '';
    const title = typeof obj.title === 'string' ? obj.title.trim() : '';
    const category =
      typeof obj.category === 'string' && validCategories.has(obj.category as PackingCategoryId)
        ? (obj.category as PackingCategoryId)
        : 'safari-clothing';
    if (!id || !title || seen.has(id)) continue;
    seen.add(id);
    clean.push({
      id,
      title: title.slice(0, 100),
      category,
    });
  }
  return clean;
}

export function buildSmartPackingPlan(params: {
  savedPackageIds: string[];
  travelDate?: string;
  checkedIds: string[];
  customItems?: CustomPackingItem[];
  language?: LanguageCode;
}): SmartPackingPlan {
  const profile = resolveDestinationsProfile({
    savedPackageIds: params.savedPackageIds,
    travelDate: params.travelDate,
  });
  const checkedSet = new Set(params.checkedIds);
  const langCopy = params.language ? getTranslations(params.language).packing : null;

  const matchedCatalog = PACKING_CATALOG_ITEMS.filter((item) =>
    itemMatchesProfile(item, profile)
  );

  const resolvedCatalog: ResolvedPackingItem[] = matchedCatalog.map((item) => {
    const locItem = langCopy?.items[item.id];
    return {
      id: item.id,
      category: item.category,
      mandatory: item.mandatory,
      perGuest: item.perGuest,
      isCustom: false,
      title: locItem?.title ?? item.title,
      reason: locItem?.reason ?? item.reason,
      regionTagLabel: locItem?.regionTagLabel ?? item.regionTagLabel,
      checked: checkedSet.has(item.id),
    };
  });

  const resolvedCustom: ResolvedPackingItem[] = (params.customItems ?? []).map(
    (custom) => ({
      id: custom.id,
      category: custom.category,
      mandatory: false,
      perGuest: false,
      isCustom: true,
      title: custom.title,
      reason:
        langCopy?.customItemReason ?? 'Added by traveler to custom packing sheet.',
      regionTagLabel: langCopy?.customItemBadge ?? 'Custom Item',
      checked: checkedSet.has(custom.id),
    })
  );

  const items = [...resolvedCatalog, ...resolvedCustom];
  const categoryCounts: Record<PackingCategoryId, { total: number; packed: number }> = {
    'health-medical': { total: 0, packed: 0 },
    'power-adapters': { total: 0, packed: 0 },
    'documents-money': { total: 0, packed: 0 },
    'safari-clothing': { total: 0, packed: 0 },
    'coast-gear': { total: 0, packed: 0 },
  };

  let packedCount = 0;
  for (const item of items) {
    categoryCounts[item.category].total += 1;
    if (item.checked) {
      packedCount += 1;
      categoryCounts[item.category].packed += 1;
    }
  }

  const totalCount = items.length;
  const progressPercent =
    totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  return {
    profile,
    items,
    packedCount,
    totalCount,
    progressPercent,
    categoryCounts,
  };
}

export function buildPackingWhatsAppMessage(params: {
  language: LanguageCode;
  plan: SmartPackingPlan;
  travelers: number;
  travelDate: string;
}): string {
  const { language, plan, travelers, travelDate } = params;
  const t = getTranslations(language);
  const pkgNames =
    plan.profile.selectedPackages.length > 0
      ? plan.profile.selectedPackages
          .map((p) => t.packages.items[p.id]?.title ?? p.title)
          .join(', ')
      : t.packing.previewTripsFallback;
  const unpackedMandatory = plan.items
    .filter((item) => item.mandatory && !item.checked)
    .slice(0, 4)
    .map((item) => item.title)
    .join('; ');

  if (language === 'sw') {
    return `Habari Cradle and Trails Tours! Ninatayarisha orodha ya mizigo (${plan.packedCount}/${plan.totalCount}) kwa safari yangu (${pkgNames}) — wasafiri ${travelers}${travelDate ? `, tarehe ${travelDate}` : ''}. Je, kuna ushauri wa ziada kuhusu dawa za malaria, adapta ya Type G, au mizigo?${unpackedMandatory ? ` Vipengele vilivyobaki: ${unpackedMandatory}.` : ''}`;
  }
  if (language === 'fr') {
    return `Bonjour Cradle and Trails Tours ! Je prépare ma liste de bagages (${plan.packedCount}/${plan.totalCount}) pour (${pkgNames}) — ${travelers} voyageurs${travelDate ? `, le ${travelDate}` : ''}. Avez-vous des conseils supplémentaires (paludisme, prise Type G, sac 15 kg) ?${unpackedMandatory ? ` Reste à préparer : ${unpackedMandatory}.` : ''}`;
  }
  if (language === 'de') {
    return `Hallo Cradle and Trails Tours! Ich erstelle meine Packliste (${plan.packedCount}/${plan.totalCount}) für (${pkgNames}) — ${travelers} Reisende${travelDate ? `, ab ${travelDate}` : ''}. Haben Sie noch Hinweise zu Malariaprophylaxe, Typ-G-Steckeradapter oder 15-kg-Gepäck?${unpackedMandatory ? ` Noch offen: ${unpackedMandatory}.` : ''}`;
  }
  return `Hello Cradle and Trails Tours! I'm using the Smart Packing Assistant (${plan.packedCount}/${plan.totalCount} ready) for ${pkgNames} — ${travelers} ${travelers === 1 ? 'traveler' : 'travelers'}${travelDate ? ` on ${travelDate}` : ''}. Any extra advice on malaria prophylaxis, Type G adapters, or luggage?${unpackedMandatory ? ` Remaining essentials: ${unpackedMandatory}.` : ''}`;
}

function sanitizePdfText(value: string): string {
  return value
    .replace(/[→➔]/g, '->')
    .replace(/[•·]/g, '-')
    .replace(/[–—]/g, '-')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/≥/g, '>=')
    .replace(/[^\u0020-\u00FF]/g, '');
}

const ORDERED_CATEGORIES: PackingCategoryId[] = [
  'health-medical',
  'power-adapters',
  'documents-money',
  'safari-clothing',
  'coast-gear',
];

export function createSmartPackingPdfDocument(params: {
  plan: SmartPackingPlan;
  language: LanguageCode;
  travelers: number;
  travelDate: string;
}): jsPDF {
  const { plan, language, travelers, travelDate } = params;
  const t = getTranslations(language);
  const pCopy = t.packing;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  const footerReserved = 16;
  let y = 0;

  const drawFooter = () => {
    const totalPages = doc.getNumberOfPages();
    for (let page = 1; page <= totalPages; page += 1) {
      doc.setPage(page);
      doc.setDrawColor(212, 175, 55);
      doc.setLineWidth(0.35);
      doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(
        sanitizePdfText(
          `Cradle and Trails Tours | Company Desk (${CONTACT_PHONE_DISPLAY}) | ${CONTACT_EMAIL}`
        ),
        margin,
        pageHeight - 8
      );
      doc.text(
        `Page ${page} / ${totalPages}`,
        pageWidth - margin,
        pageHeight - 8,
        { align: 'right' }
      );
    }
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm <= pageHeight - footerReserved) return;
    doc.addPage();
    y = 16;
  };

  // Header Banner
  doc.setFillColor(10, 25, 49);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 34, pageWidth, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(212, 175, 55);
  doc.text(sanitizePdfText(pCopy.eyebrow.toUpperCase()), margin, 11);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text(sanitizePdfText(pCopy.heading), margin, 20);

  const selectedNames =
    plan.profile.selectedPackages.length > 0
      ? plan.profile.selectedPackages
          .map((p) => t.packages.items[p.id]?.title ?? p.title)
          .join(' + ')
      : pCopy.previewTripsFallback;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(226, 232, 240);
  doc.text(
    sanitizePdfText(
      `${selectedNames}  |  ${travelers} ${travelers === 1 ? 'Traveler' : 'Travelers'}${travelDate ? `  |  ${travelDate}` : ''}`
    ),
    margin,
    28
  );

  y = 43;

  // Regional Essentials Quick Summary Box
  const advisories: string[] = [
    `${pCopy.advisoryLabels.malaria}: ${
      plan.profile.malariaRiskLevel === 'high-coastal-lowland'
        ? pCopy.advisoryValues.malariaHighCoast
        : pCopy.advisoryValues.malariaSafari
    }`,
    `${pCopy.advisoryLabels.plugs}: ${pCopy.advisoryValues.plugs}`,
    `${pCopy.advisoryLabels.luggage}: ${
      plan.profile.requiresBushFlight15Kg
        ? pCopy.advisoryValues.luggage15Kg
        : pCopy.advisoryValues.luggageStandard
    }`,
    `${pCopy.advisoryLabels.visas}: ${
      plan.profile.requiresCrossBorderYellowFever
        ? pCopy.advisoryValues.visaCrossBorder
        : pCopy.advisoryValues.visaKenyaOnly
    }`,
  ];

  const boxHeight = 8 + advisories.length * 5.2;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, 'FD');

  let boxY = y + 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(10, 25, 49);
  doc.text(
    sanitizePdfText(
      `${pCopy.regionalBriefHeading} (${plan.packedCount}/${plan.totalCount} ${pCopy.packedUnit})`
    ),
    margin + 4,
    boxY
  );
  boxY += 5.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(51, 65, 85);
  for (const adv of advisories) {
    doc.text(sanitizePdfText(`- ${adv}`), margin + 4, boxY);
    boxY += 4.8;
  }

  y += boxHeight + 7;

  // Categorized Printable Checklist
  for (const catId of ORDERED_CATEGORIES) {
    const catItems = plan.items.filter((item) => item.category === catId);
    if (catItems.length === 0) continue;

    ensureSpace(16);
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(10, 25, 49);
    doc.text(
      sanitizePdfText(
        `${pCopy.categories[catId]} (${plan.categoryCounts[catId].packed}/${plan.categoryCounts[catId].total})`
      ),
      margin + 3,
      y + 4.8
    );
    y += 10;

    for (const item of catItems) {
      const reasonLines = doc.splitTextToSize(
        sanitizePdfText(item.reason),
        contentWidth - 11
      ) as string[];
      const rowHeight = 5.5 + reasonLines.length * 4 + 2.5;
      ensureSpace(rowHeight);

      // Draw crisp checkbox square
      doc.setDrawColor(10, 25, 49);
      doc.setLineWidth(0.35);
      doc.rect(margin + 1.5, y - 3.3, 3.6, 3.6);
      if (item.checked) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(21, 128, 61);
        doc.text('X', margin + 2.3, y - 0.5);
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(10, 25, 49);
      const badgeSuffix = item.mandatory
        ? ` [${pCopy.essentialTag}]`
        : '';
      doc.text(
        sanitizePdfText(`${item.title}${badgeSuffix}`),
        margin + 8,
        y
      );

      y += 4.2;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(71, 85, 105);
      doc.text(reasonLines, margin + 8, y);
      y += reasonLines.length * 3.9 + 3;
    }

    y += 2;
  }

  drawFooter();
  return doc;
}

export function generateSmartPackingPdfBytes(params: {
  plan: SmartPackingPlan;
  language: LanguageCode;
  travelers: number;
  travelDate: string;
}): Uint8Array {
  const doc = createSmartPackingPdfDocument(params);
  const buffer = doc.output('arraybuffer');
  return new Uint8Array(buffer);
}

export function downloadSmartPackingPdf(params: {
  plan: SmartPackingPlan;
  language: LanguageCode;
  travelers: number;
  travelDate: string;
}): void {
  const doc = createSmartPackingPdfDocument(params);
  doc.save('cradle-and-trails-smart-packing-checklist.pdf');
}
