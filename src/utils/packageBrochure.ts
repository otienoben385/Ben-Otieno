import { jsPDF } from 'jspdf';
import type { TourPackage } from '../data/tours';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  TOUR_PACKAGES,
} from '../data/tours';
import { getTranslations } from '../i18n/translations';
import {
  calculateOptionalAddOnsEstimate,
  formatAddOnPriceRange,
} from './optionalAddOns';
import {
  MULTI_COUNTRY_CIRCUITS,
  getCircuitTierPriceUsd,
  type CircuitBudgetTier,
  type MultiCountryCircuit,
} from './multiCountry';
import {
  applyPromoDiscount,
  calculateSafariEstimate,
  formatCurrency,
  type CurrencyCode,
  type LanguageCode,
  type RoomPreference,
} from './travelLogic';

export type BrochureTarget =
  | { kind: 'standard'; pkgId: string }
  | { kind: 'multi-country'; circuitId: MultiCountryCircuit['id'] };

export interface BrochureItineraryStep {
  day: number;
  title: string;
  location: string;
  details: string;
}

export interface BrochureAddOnLine {
  id: string;
  activity: string;
  location: string;
  perGuestLabel: string;
  minTotalUsd: number;
  maxTotalUsd: number;
  midpointTotalUsd: number;
}

export interface BrochurePricingBreakdown {
  currency: CurrencyCode;
  travelers: number;
  roomPreference: RoomPreference;
  budgetTier?: CircuitBudgetTier;
  tierLabel?: string;
  basePerGuestUsd: number;
  baseSubtotalUsd: number;
  privateUpgradePerGuestUsd: number;
  privateUpgradeTotalUsd: number;
  promoCode: string;
  promoApplied: boolean;
  promoDiscountUsd: number;
  addOns: BrochureAddOnLine[];
  addOnsMinTotalUsd: number;
  addOnsMaxTotalUsd: number;
  addOnsMidpointTotalUsd: number;
  estimatedTotalUsd: number;
  depositUsd: number;
  balanceUsd: number;
  midRangeComparisonUsd?: number;
  luxuryComparisonUsd?: number;
}

export interface PackageBrochureData {
  target: BrochureTarget;
  filename: string;
  eyebrow: string;
  title: string;
  regionLabel: string;
  durationLabel: string;
  dateWindowLabel?: string;
  summary: string;
  routeStops?: string[];
  logisticsNote?: string;
  visaNote?: string;
  itinerary: BrochureItineraryStep[];
  inclusions: string[];
  exclusions: string[];
  pricing: BrochurePricingBreakdown;
  generatedDateIso: string;
  contactDesk: {
    company: string;
    tagline: string;
    advisor: string;
    phone: string;
    email: string;
    location: string;
  };
}

export const PACKAGE_EXCLUSIONS_BY_ID: Record<
  LanguageCode,
  Record<string, string[]>
> = {
  en: {
    'serengeti-tanzania': [
      'International airfare to Kilimanjaro (JRO) or Nairobi',
      'Tanzania e-Visa fees and mandatory Yellow Fever certificate',
      'Optional Serengeti hot-air balloon safari ($599/guest) & Olduvai Gorge stopover',
      'Comprehensive travel, medical & AMREF evacuation insurance',
      'Driver-guide gratuities, laundry, and alcoholic or personal drinks',
    ],
    'kenya-tanzania-combo': [
      'International flights and single-entry visas for Kenya (eTA) & Tanzania',
      'Mandatory Yellow Fever vaccination certificate for Isebania/Namanga border entry',
      'Optional Maasai village visit ($30-$50) or sunrise hot-air balloon flights',
      'Comprehensive travel, medical & emergency evacuation insurance',
      'Tips, laundry, alcoholic beverages, and items of a personal nature',
    ],
    'coastal-explorer': [
      'International or domestic flights into Mombasa / Ukunda (available on request)',
      'Kenya Electronic Travel Authorization (eTA) and travel insurance',
      'Optional PADI scuba diving courses, deep-sea fishing, and water sports rentals',
      'Lunches not listed on resort plan, tips, laundry, and bar bills',
    ],
    'bush-safari': [
      'International flights and Kenya Electronic Travel Authorization (eTA)',
      'Optional Maasai village visit ($30-$50) and hot-air balloon safari ($450-$550)',
      'Personal medical and emergency evacuation travel insurance',
      'Driver-guide tips, laundry, and alcoholic or soft beverages at lodges',
    ],
    'bush-beach-combo': [
      'International flights into Nairobi/Mombasa and Kenya eTA authorization',
      'Optional Masai Mara hot-air balloon flight ($480-$550) or night conservancy drive',
      'Travel and AMREF Flying Doctors medical evacuation insurance',
      'Tips, laundry, spa treatments, and personal alcoholic beverages',
    ],
    'christmas-package': [
      'International airfare into Nairobi or Mombasa and Kenya eTA fees',
      'Optional festive excursions, hot-air balloon rides, or private reef charters',
      'Travel insurance, personal medications, tips, and bar purchases',
    ],
    'new-year-package': [
      'International flights and Kenya Electronic Travel Authorization (eTA)',
      'Optional deep-sea charters, spa sessions, or extra museum admissions',
      'Personal travel insurance, guide gratuities, laundry, and personal beverages',
    ],
  },
  sw: {
    'serengeti-tanzania': [
      'Ndege za kimataifa hadi Kilimanjaro (JRO) au Nairobi',
      'Ada ya e-Visa ya Tanzania na cheti cha lazima cha Homa ya Manjano',
      'Putoni ya hewa moto Serengeti ($599/msafiri) na makumbusho ya Olduvai',
      'Bima ya safari, matibabu na uokoaji wa dharura (AMREF)',
      'Bakshishi ya dereva-mwongozi, ufuaji na vinywaji binafsi',
    ],
    'kenya-tanzania-combo': [
      'Ndege za kimataifa na viza za Kenya (eTA) na Tanzania',
      'Cheti cha lazima cha Homa ya Manjano kwa kuvuka mpaka wa Isebania/Namanga',
      'Ziara ya kijiji cha Wamasai ($30-$50) au safari ya putoni ya mawio',
      'Bima kamili ya safari na uokoaji wa dharura',
      'Bakshishi, ufuaji, vinywaji vya pombe na gharama za kibinafsi',
    ],
    'coastal-explorer': [
      'Ndege za kimataifa au za ndani hadi Mombasa / Ukunda (hutolewa kwa ombi)',
      'Kibali cha Kenya eTA na bima binafsi ya safari',
      'Kozi za kupiga mbizi (scuba diving) au uvuvi wa bahari kuu',
      'Chakula cha mchana kisichoorodheshwa, bakshishi, ufuaji na vinywaji',
    ],
    'bush-safari': [
      'Ndege za kimataifa na kibali cha Kenya eTA',
      'Ziara ya kijiji cha Wamasai ($30-$50) au putoni ya hewa moto ($450-$550)',
      'Bima binafsi ya matibabu na uokoaji wa dharura',
      'Bakshishi ya mwongozi, ufuaji na vinywaji katika kambi/lodge',
    ],
    'bush-beach-combo': [
      'Ndege za kimataifa hadi Nairobi/Mombasa na kibali cha Kenya eTA',
      'Putoni ya hewa moto Masai Mara ($480-$550) au game drive ya usiku',
      'Bima ya safari na uokoaji wa AMREF Flying Doctors',
      'Bakshishi, ufuaji, huduma za spa na vinywaji binafsi',
    ],
    'christmas-package': [
      'Ndege za kimataifa na ada za Kenya eTA',
      'Matembezi ya ziada ya sikukuu, putoni au boti binafsi za miamba',
      'Bima ya safari, dawa binafsi, bakshishi na vinywaji',
    ],
    'new-year-package': [
      'Ndege za kimataifa na kibali cha Kenya eTA',
      'Uvuvi wa baharini, huduma za spa au viingilio vya ziada vya makumbusho',
      'Bima binafsi ya safari, bakshishi, ufuaji na vinywaji binafsi',
    ],
  },
  fr: {
    'serengeti-tanzania': [
      'Vols internationaux vers Kilimandjaro (JRO) ou Nairobi',
      'Frais d’e-Visa Tanzanie et certificat obligatoire de Fièvre Jaune',
      'Vol en montgolfière au Serengeti (599 $/pers.) et visite d’Olduvai en option',
      'Assurance voyage, médicale et évacuation sanitaire (AMREF)',
      'Pourboires du chauffeur-guide, blanchisserie et boissons personnelles',
    ],
    'kenya-tanzania-combo': [
      'Vols internationaux et visas Kenya (eTA) et Tanzanie',
      'Certificat obligatoire de Fièvre Jaune pour le passage d’Isebania/Namanga',
      'Visite de village masaï (30-50 $) ou vol en montgolfière en option',
      'Assurance voyage, médicale et évacuation d’urgence',
      'Pourboires, blanchisserie, boissons alcoolisées et dépenses personnelles',
    ],
    'coastal-explorer': [
      'Vols internationaux ou intérieurs vers Mombasa / Ukunda (sur demande)',
      'Autorisation électronique Kenya eTA et assurance voyage',
      'Plongée sous-marine PADI, pêche au gros et sports nautiques en option',
      'Déjeuners libres non mentionnés, pourboires, blanchisserie et bar',
    ],
    'bush-safari': [
      'Vols internationaux et autorisation Kenya eTA',
      'Visite de village masaï (30-50 $) ou montgolfière au lever du soleil',
      'Assurance voyage médicale et évacuation d’urgence',
      'Pourboires, blanchisserie et boissons alcoolisées aux lodges',
    ],
    'bush-beach-combo': [
      'Vols internationaux vers Nairobi/Mombasa et Kenya eTA',
      'Vol en montgolfière au Masai Mara (480-550 $) ou safari nocturne',
      'Assurance voyage et couverture médicale AMREF Flying Doctors',
      'Pourboires, blanchisserie, soins spa et boissons personnelles',
    ],
    'christmas-package': [
      'Vols internationaux vers Nairobi ou Mombasa et frais Kenya eTA',
      'Excursions festives en option, montgolfière ou sorties privées en mer',
      'Assurance voyage, pharmacie personnelle, pourboires et consommations au bar',
    ],
    'new-year-package': [
      'Vols internationaux et autorisation Kenya eTA',
      'Croisières privées, soins bien-être ou musées supplémentaires',
      'Assurance voyage, pourboires des guides, blanchisserie et boissons personnelles',
    ],
  },
  de: {
    'serengeti-tanzania': [
      'Internationale Flüge nach Kilimandscharo (JRO) oder Nairobi',
      'Tansania e-Visum sowie vorgeschriebene Gelbfieber-Impfbescheinigung',
      'Optionale Heißluftballonfahrt in der Serengeti (599 $/Gast) & Olduvai-Besuch',
      'Reisekranken-, Rücktritt- und AMREF-Evakuierungsversicherung',
      'Trinkgelder für Fahrer-Guide, Wäscheservice und persönliche Getränke',
    ],
    'kenya-tanzania-combo': [
      'Internationale Flüge sowie Einzelvisa für Kenia (eTA) & Tansania',
      'Pflicht-Gelbfieberimpfpass für den Grenzübergang Isebania / Namanga',
      'Optionaler Massai-Dorfbesuch (30-50 $) oder Heißluftballonfahrt',
      'Reise-, Kranken- und Notfallevakuierungsversicherung',
      'Trinkgelder, Wäscheservice, alkoholische Getränke & persönliche Ausgaben',
    ],
    'coastal-explorer': [
      'Internationale oder Inlandsflüge nach Mombasa / Ukunda (auf Anfrage)',
      'Kenia eTA-Reisegenehmigung und persönliche Reiseversicherung',
      'Optionale PADI-Tauchkurse, Hochseefischen und Wassersportverleih',
      'Nicht genannte Mittagessen, Trinkgelder, Wäscheservice und Bargetränke',
    ],
    'bush-safari': [
      'Internationale Flüge sowie Kenia eTA-Genehmigung',
      'Optionaler Massai-Dorfbesuch (30-50 $) & Heißluftballonfahrt (450-550 $)',
      'Persönliche Reisekranken- und Notfallevakuierungsversicherung',
      'Trinkgelder, Wäscheservice sowie Getränke in den Safari-Lodges',
    ],
    'bush-beach-combo': [
      'Internationale Flüge nach Nairobi/Mombasa und Kenia eTA',
      'Optionale Ballonfahrt in der Masai Mara (480-550 $) oder Nachtpirschfahrt',
      'Reise- und AMREF-Flying-Doctors-Evakuierungsversicherung',
      'Trinkgelder, Wäscheservice, Spa-Behandlungen und persönliche Getränke',
    ],
    'christmas-package': [
      'Internationale Flüge nach Nairobi/Mombasa sowie Kenia eTA-Gebühren',
      'Optionale Festtagsausflüge, Ballonfahrten oder private Riff-Bootscharter',
      'Reiseversicherung, persönliche Reiseapotheke, Trinkgelder & Bargetränke',
    ],
    'new-year-package': [
      'Internationale Flüge und Kenia eTA-Einreisegenehmigung',
      'Optionale private Bootscharter, Spa-Anwendungen oder Museumsbesuche',
      'Reiseversicherung, Guide-Trinkgelder, Wäscheservice und persönliche Getränke',
    ],
  },
};

export function sanitizePdfText(text: string): string {
  return String(text ?? '')
    .replace(/→/g, ' -> ')
    .replace(/←/g, ' <- ')
    .replace(/[–—]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/•/g, '*')
    .replace(/·/g, '|')
    .replace(/✓/g, '[OK]')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugifyBrochureFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `cradle-and-trails-${slug || 'safari'}-brochure.pdf`;
}

export function getPackageExclusions(
  pkgId: string,
  language: LanguageCode
): string[] {
  const dict = PACKAGE_EXCLUSIONS_BY_ID[language] ?? PACKAGE_EXCLUSIONS_BY_ID.en;
  return (
    dict[pkgId] ??
    PACKAGE_EXCLUSIONS_BY_ID.en[pkgId] ?? [
      'International airfare and travel visa fees',
      'Comprehensive travel, medical & emergency evacuation insurance',
      'Personal tips, laundry, and alcoholic beverages',
    ]
  );
}

export function buildPackageBrochureData(params: {
  target: BrochureTarget;
  language: LanguageCode;
  currency: CurrencyCode;
  travelers: number;
  roomPreference: RoomPreference;
  promoCode?: string;
  selectedAddOnIds?: string[];
  budgetTier?: CircuitBudgetTier;
  generatedDateIso?: string;
}): PackageBrochureData {
  const t = getTranslations(params.language);
  const target = params.target;
  const safeTravelers = Number.isFinite(params.travelers)
    ? Math.max(1, Math.min(20, Math.floor(params.travelers)))
    : 2;
  const generatedDateIso =
    params.generatedDateIso ?? new Date().toISOString().slice(0, 10);

  const addOnCalc = calculateOptionalAddOnsEstimate(
    params.selectedAddOnIds ?? [],
    safeTravelers
  );
  const addOns: BrochureAddOnLine[] = addOnCalc.selectedItems.map((item) => {
    const locAddOn = t.packages.addOns.items[item.id];
    const perGuestLabel = formatAddOnPriceRange(
      item.minPriceUsd,
      item.maxPriceUsd,
      params.currency
    );
    return {
      id: item.id,
      activity: locAddOn?.activity ?? item.activity,
      location: locAddOn?.location ?? item.location,
      perGuestLabel,
      minTotalUsd: item.minPriceUsd * safeTravelers,
      maxTotalUsd: item.maxPriceUsd * safeTravelers,
      midpointTotalUsd: Math.round(
        ((item.minPriceUsd + item.maxPriceUsd) / 2) * safeTravelers
      ),
    };
  });

  if (target.kind === 'multi-country') {
    const circuit =
      MULTI_COUNTRY_CIRCUITS.find((c) => c.id === target.circuitId) ??
      MULTI_COUNTRY_CIRCUITS[0];
    const tier: CircuitBudgetTier = params.budgetTier ?? 'mid-range';
    const localized = t.multiCountry.items[circuit.id];
    const tierCopy = t.multiCountry.tiers[tier];
    const basePerGuestUsd = getCircuitTierPriceUsd(circuit, tier);
    const baseSubtotalUsd = basePerGuestUsd * safeTravelers;
    const promo = applyPromoDiscount(baseSubtotalUsd, params.promoCode ?? '');
    const estimatedTotalUsd = promo.finalUsd + addOnCalc.midpointTotalUsd;
    const depositUsd = Math.round(estimatedTotalUsd * 0.3);
    const balanceUsd = Math.max(0, estimatedTotalUsd - depositUsd);

    const itinerary: BrochureItineraryStep[] = localized.routeStops.map(
      (stop, idx) => ({
        day: idx + 1,
        title:
          idx === 0
            ? `${t.brochure.stageDeparture}: ${stop}`
            : idx === localized.routeStops.length - 1
              ? `${t.brochure.stageFinale}: ${stop}`
              : `${t.brochure.stageSector}: ${stop}`,
        location: localized.countries,
        details:
          idx === 0
            ? localized.brochurePitch
            : idx === localized.routeStops.length - 1
              ? `${localized.visaSummary}`
              : `${localized.borderHandover}`,
      })
    );

    return {
      target: params.target,
      filename: slugifyBrochureFilename(`${localized.theme}-${tier}`),
      eyebrow: `${t.multiCountry.eyebrow} · ${tierCopy.label}`,
      title: localized.theme,
      regionLabel: localized.countries,
      durationLabel: localized.duration,
      summary: localized.brochurePitch,
      routeStops: localized.routeStops,
      logisticsNote: localized.borderHandover,
      visaNote: localized.visaSummary,
      itinerary,
      inclusions: localized.inclusions,
      exclusions: localized.exclusions,
      pricing: {
        currency: params.currency,
        travelers: safeTravelers,
        roomPreference: params.roomPreference,
        budgetTier: tier,
        tierLabel: tierCopy.label,
        basePerGuestUsd,
        baseSubtotalUsd,
        privateUpgradePerGuestUsd: 0,
        privateUpgradeTotalUsd: 0,
        promoCode: promo.code,
        promoApplied: promo.isApplied,
        promoDiscountUsd: promo.discountUsd,
        addOns,
        addOnsMinTotalUsd: addOnCalc.minTotalUsd,
        addOnsMaxTotalUsd: addOnCalc.maxTotalUsd,
        addOnsMidpointTotalUsd: addOnCalc.midpointTotalUsd,
        estimatedTotalUsd,
        depositUsd,
        balanceUsd,
        midRangeComparisonUsd: circuit.midRangePriceUsd,
        luxuryComparisonUsd: circuit.luxuryPriceUsd,
      },
      generatedDateIso,
      contactDesk: {
        company: 'Cradle and Trails Tours',
        tagline: t.footer.tagline,
        advisor: 'Company Desk',
        phone: CONTACT_PHONE_DISPLAY,
        email: CONTACT_EMAIL,
        location: 'Mombasa, Kenya',
      },
    };
  }

  const pkg: TourPackage =
    TOUR_PACKAGES.find((item) => item.id === target.pkgId) ??
    TOUR_PACKAGES[0];
  const locPkg = t.packages.items[pkg.id];
  const title = locPkg?.title ?? pkg.title;
  const regionLabel = locPkg?.regionLabel ?? pkg.regionLabel;
  const durationLabel = locPkg?.durationLabel ?? pkg.durationLabel;
  const dateWindowLabel = locPkg?.dateWindowLabel ?? pkg.dateWindowLabel;
  const summary = locPkg?.summary ?? pkg.summary;
  const inclusions = locPkg?.included ?? pkg.included;
  const exclusions = getPackageExclusions(pkg.id, params.language);

  const itinerary: BrochureItineraryStep[] = pkg.itinerary.map((stop, idx) => {
    const locStep = locPkg?.itinerary[idx];
    return {
      day: stop.day,
      title: locStep?.title ?? stop.title,
      location: stop.location,
      details: locStep?.details ?? stop.details,
    };
  });

  const safariEst = calculateSafariEstimate({
    priceUsd: pkg.priceUsd,
    privateUpgradePerGuestUsd: pkg.privateUpgradePerGuestUsd,
    travelers: safeTravelers,
    roomPreference: params.roomPreference,
  });
  const baseSubtotalUsd = safariEst.subtotalUsd;
  const privateUpgradeTotalUsd = safariEst.upgradeUsd;
  const promo = applyPromoDiscount(
    safariEst.totalUsd,
    params.promoCode ?? ''
  );
  const estimatedTotalUsd = promo.finalUsd + addOnCalc.midpointTotalUsd;
  const depositUsd = Math.round(estimatedTotalUsd * 0.3);
  const balanceUsd = Math.max(0, estimatedTotalUsd - depositUsd);

  return {
    target: params.target,
    filename: slugifyBrochureFilename(title),
    eyebrow: t.brochure.docEyebrow,
    title,
    regionLabel,
    durationLabel,
    dateWindowLabel,
    summary,
    itinerary,
    inclusions,
    exclusions,
    pricing: {
      currency: params.currency,
      travelers: safeTravelers,
      roomPreference: params.roomPreference,
      basePerGuestUsd: pkg.priceUsd,
      baseSubtotalUsd,
      privateUpgradePerGuestUsd: pkg.privateUpgradePerGuestUsd,
      privateUpgradeTotalUsd,
      promoCode: promo.code,
      promoApplied: promo.isApplied,
      promoDiscountUsd: promo.discountUsd,
      addOns,
      addOnsMinTotalUsd: addOnCalc.minTotalUsd,
      addOnsMaxTotalUsd: addOnCalc.maxTotalUsd,
      addOnsMidpointTotalUsd: addOnCalc.midpointTotalUsd,
      estimatedTotalUsd,
      depositUsd,
      balanceUsd,
    },
    generatedDateIso,
    contactDesk: {
      company: 'Cradle and Trails Tours',
      tagline: t.footer.tagline,
      advisor: 'Company Desk',
      phone: CONTACT_PHONE_DISPLAY,
      email: CONTACT_EMAIL,
      location: 'Mombasa, Kenya',
    },
  };
}

export function createPackageBrochurePdfDocument(
  brochure: PackageBrochureData,
  language: LanguageCode
): jsPDF {
  const t = getTranslations(language);
  const bCopy = t.brochure;
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const footerReserved = 18;
  let y = 0;

  const formatMoney = (usd: number) => {
    const primary = formatCurrency(usd, brochure.pricing.currency);
    if (brochure.pricing.currency === 'USD') return primary;
    return `${primary} (${formatCurrency(usd, 'USD')})`;
  };

  const ensureSpace = (requiredHeight: number) => {
    if (y + requiredHeight > pageHeight - footerReserved) {
      doc.addPage();
      y = 18;
    }
  };

  // Top Midnight Navy Brand Header Banner
  doc.setFillColor(10, 25, 49);
  doc.rect(0, 0, pageWidth, 44, 'F');
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 44, pageWidth, 1.5, 'F');

  doc.setTextColor(212, 175, 55);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(
    sanitizePdfText(
      `CRADLE AND TRAILS TOURS | ${bCopy.docEyebrow.toUpperCase()}`
    ),
    margin,
    13
  );

  doc.setTextColor(255, 255, 255);
  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  const titleLines = doc.splitTextToSize(
    sanitizePdfText(brochure.title),
    contentWidth
  );
  doc.text(titleLines[0] ?? sanitizePdfText(brochure.title), margin, 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(226, 232, 240);
  const metaLine = [
    brochure.regionLabel,
    brochure.durationLabel,
    brochure.dateWindowLabel,
    brochure.pricing.tierLabel,
  ]
    .filter(Boolean)
    .join(' | ');
  doc.text(sanitizePdfText(metaLine), margin, 32.5);

  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  doc.text(
    sanitizePdfText(
      `${bCopy.preparedLabel}: ${brochure.generatedDateIso} | ${bCopy.currencyLabel}: ${brochure.pricing.currency}`
    ),
    margin,
    39
  );

  y = 54;

  // Overview Section
  doc.setTextColor(138, 102, 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(sanitizePdfText(bCopy.overviewHeading.toUpperCase()), margin, y);
  y += 5;

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const summaryLines = doc.splitTextToSize(
    sanitizePdfText(brochure.summary),
    contentWidth
  );
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 4.8 + 5;

  // Pricing Breakdown Card
  const pricingLines: Array<{
    label: string;
    value: string;
    emphasis?: boolean;
    accent?: 'green' | 'gold';
  }> = [
    {
      label: `${bCopy.baseRateRow} (${brochure.pricing.travelers} ${bCopy.travelersUnit} x ${formatMoney(brochure.pricing.basePerGuestUsd)})`,
      value: formatMoney(brochure.pricing.baseSubtotalUsd),
    },
  ];

  if (brochure.pricing.privateUpgradePerGuestUsd > 0) {
    pricingLines.push({
      label:
        brochure.pricing.roomPreference === 'private'
          ? `${bCopy.privateRoomRow} (${brochure.pricing.travelers} x ${formatMoney(brochure.pricing.privateUpgradePerGuestUsd)})`
          : `${bCopy.sharedRoomRow} (${bCopy.optionalUpgradeNote}: +${formatMoney(brochure.pricing.privateUpgradePerGuestUsd)}/${bCopy.guestUnit})`,
      value:
        brochure.pricing.roomPreference === 'private'
          ? formatMoney(brochure.pricing.privateUpgradeTotalUsd)
          : formatMoney(0),
    });
  }

  if (brochure.pricing.promoApplied) {
    pricingLines.push({
      label: `${bCopy.promoRow} (${brochure.pricing.promoCode} -10%)`,
      value: `-${formatMoney(brochure.pricing.promoDiscountUsd)}`,
      accent: 'green',
    });
  }

  for (const addOn of brochure.pricing.addOns) {
    pricingLines.push({
      label: `${bCopy.addOnPrefix}: ${addOn.activity} (${addOn.location}, ${addOn.perGuestLabel}/${bCopy.guestUnit})`,
      value: `+${formatMoney(addOn.midpointTotalUsd)}`,
    });
  }

  const pricingBoxHeight = 26 + pricingLines.length * 6.5 + 16;
  ensureSpace(pricingBoxHeight + 6);

  doc.setFillColor(250, 248, 245);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, pricingBoxHeight, 2.5, 2.5, 'FD');

  let py = y + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(10, 25, 49);
  doc.text(sanitizePdfText(bCopy.pricingHeading.toUpperCase()), margin + 5, py);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    sanitizePdfText(
      `${brochure.pricing.travelers} ${bCopy.travelersUnit} | ${
        brochure.pricing.roomPreference === 'private'
          ? bCopy.privateRoomLabel
          : bCopy.sharedRoomLabel
      }`
    ),
    pageWidth - margin - 5,
    py,
    { align: 'right' }
  );
  py += 6;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin + 5, py, pageWidth - margin - 5, py);
  py += 5.5;

  doc.setFontSize(9.2);
  for (const row of pricingLines) {
    if (row.accent === 'green') {
      doc.setTextColor(21, 128, 61);
    } else {
      doc.setTextColor(51, 65, 85);
    }
    doc.setFont('helvetica', 'normal');
    doc.text(sanitizePdfText(row.label), margin + 5, py);

    doc.setFont('courier', 'bold');
    doc.text(sanitizePdfText(row.value), pageWidth - margin - 5, py, {
      align: 'right',
    });
    py += 6.5;
  }

  doc.setDrawColor(203, 213, 225);
  doc.line(margin + 5, py - 1.5, pageWidth - margin - 5, py - 1.5);
  py += 4.5;

  // Estimated Total + 30% Deposit + Balance Due
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(10, 25, 49);
  doc.text(sanitizePdfText(bCopy.estimatedTotalRow), margin + 5, py);
  doc.setFont('courier', 'bold');
  doc.text(
    sanitizePdfText(formatMoney(brochure.pricing.estimatedTotalUsd)),
    pageWidth - margin - 5,
    py,
    { align: 'right' }
  );
  py += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  doc.setTextColor(138, 102, 8);
  doc.text(sanitizePdfText(bCopy.deposit30Row), margin + 5, py);
  doc.setFont('courier', 'bold');
  doc.text(
    sanitizePdfText(formatMoney(brochure.pricing.depositUsd)),
    pageWidth - margin - 5,
    py,
    { align: 'right' }
  );
  py += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(sanitizePdfText(bCopy.balanceDueRow), margin + 5, py);
  doc.setFont('courier', 'normal');
  doc.text(
    sanitizePdfText(formatMoney(brochure.pricing.balanceUsd)),
    pageWidth - margin - 5,
    py,
    { align: 'right' }
  );

  y += pricingBoxHeight + 8;

  // Multi-country budget comparison note (if applicable)
  if (
    brochure.pricing.midRangeComparisonUsd !== undefined &&
    brochure.pricing.luxuryComparisonUsd !== undefined
  ) {
    ensureSpace(14);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    const compareText = sanitizePdfText(
      `${bCopy.tierComparisonNote}: Mid-Range ${formatMoney(brochure.pricing.midRangeComparisonUsd)}/${bCopy.guestUnit} vs Luxury ${formatMoney(brochure.pricing.luxuryComparisonUsd)}/${bCopy.guestUnit}.`
    );
    doc.text(compareText, margin, y);
    y += 7;
  }

  // Day-by-Day Itinerary Section
  ensureSpace(18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(138, 102, 8);
  doc.text(sanitizePdfText(bCopy.itineraryHeading.toUpperCase()), margin, y);
  y += 6;

  for (const step of brochure.itinerary) {
    const detailLines = doc.splitTextToSize(
      sanitizePdfText(step.details),
      contentWidth - 8
    );
    const blockHeight = 11 + detailLines.length * 4.5 + 3;
    ensureSpace(blockHeight);

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, blockHeight, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(10, 25, 49);
    doc.text(
      sanitizePdfText(`${bCopy.dayPrefix} ${step.day}: ${step.title}`),
      margin + 4,
      y + 5.5
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(138, 102, 8);
    doc.text(sanitizePdfText(step.location), pageWidth - margin - 4, y + 5.5, {
      align: 'right',
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(71, 85, 105);
    doc.text(detailLines, margin + 4, y + 10.5);

    y += blockHeight + 3;
  }

  y += 4;

  // Inclusions List
  ensureSpace(16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(21, 128, 61);
  doc.text(sanitizePdfText(bCopy.inclusionsHeading.toUpperCase()), margin, y);
  y += 5.5;

  for (const item of brochure.inclusions) {
    const lines = doc.splitTextToSize(sanitizePdfText(item), contentWidth - 7);
    ensureSpace(lines.length * 4.5 + 2);
    doc.setFont('courier', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(21, 128, 61);
    doc.text('+', margin + 1, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(51, 65, 85);
    doc.text(lines, margin + 6, y);
    y += lines.length * 4.5 + 1.8;
  }

  y += 4;

  // Exclusions List
  ensureSpace(16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(10, 25, 49);
  doc.text(sanitizePdfText(bCopy.exclusionsHeading.toUpperCase()), margin, y);
  y += 5.5;

  for (const item of brochure.exclusions) {
    const lines = doc.splitTextToSize(sanitizePdfText(item), contentWidth - 7);
    ensureSpace(lines.length * 4.5 + 2);
    doc.setFont('courier', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(138, 102, 8);
    doc.text('-', margin + 1, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(71, 85, 105);
    doc.text(lines, margin + 6, y);
    y += lines.length * 4.5 + 1.8;
  }

  // Optional Border & Visa Advisory
  if (brochure.logisticsNote || brochure.visaNote) {
    const combinedNotes = [brochure.logisticsNote, brochure.visaNote]
      .filter(Boolean)
      .join(' ');
    const noteLines = doc.splitTextToSize(
      sanitizePdfText(combinedNotes),
      contentWidth - 8
    );
    const boxH = 10 + noteLines.length * 4.4;
    ensureSpace(boxH + 4);
    y += 3;

    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(253, 230, 138);
    doc.roundedRect(margin, y, contentWidth, boxH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(146, 64, 14);
    doc.text(
      sanitizePdfText(bCopy.logisticsHeading.toUpperCase()),
      margin + 4,
      y + 5.5
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(120, 53, 15);
    doc.text(noteLines, margin + 4, y + 10);
    y += boxH + 4;
  }

  // Stamp clean contact & pagination footer on every page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      sanitizePdfText(
        `${brochure.contactDesk.company} | ${brochure.contactDesk.advisor} (${brochure.contactDesk.phone}) | ${brochure.contactDesk.email} | M-Pesa / Card / PayPal`
      ),
      margin,
      pageHeight - 8
    );

    doc.text(
      sanitizePdfText(`${bCopy.pageLabel} ${p}/${totalPages}`),
      pageWidth - margin,
      pageHeight - 8,
      { align: 'right' }
    );
  }

  return doc;
}

export function generatePackageBrochurePdfBytes(
  brochure: PackageBrochureData,
  language: LanguageCode
): Uint8Array {
  const doc = createPackageBrochurePdfDocument(brochure, language);
  return new Uint8Array(doc.output('arraybuffer'));
}

export function downloadPackageBrochurePdf(
  brochure: PackageBrochureData,
  language: LanguageCode
): string {
  const doc = createPackageBrochurePdfDocument(brochure, language);
  doc.save(brochure.filename);
  return brochure.filename;
}
