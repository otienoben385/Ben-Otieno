import {
  WHATSAPP_NUMBER,
  type DestinationCategory,
  type DestinationHighlight,
  type EssentialRequirementItem,
  type PackageCategory,
  type RequirementCategory,
  type RequirementScope,
  type TourPackage,
} from '../data/tours';
import { getTranslations } from '../i18n/translations';
import {
  CURRENCY_OPTIONS,
  CURRENCY_STORAGE_KEY,
  DEFAULT_CURRENCY_RATES,
  convertCurrency,
  convertFromUsd,
  formatConvertedAmount,
  formatCurrency,
  formatRateSummary,
  resolveCurrencyCode,
  type CurrencyCode,
  type CurrencyMetadata,
  type CurrencyRateMap,
} from './currency';

export {
  CURRENCY_OPTIONS,
  CURRENCY_STORAGE_KEY,
  DEFAULT_CURRENCY_RATES,
  convertCurrency,
  convertFromUsd,
  formatConvertedAmount,
  formatCurrency,
  formatRateSummary,
  resolveCurrencyCode,
  type CurrencyCode,
  type CurrencyMetadata,
  type CurrencyRateMap,
};

export type SortOption = 'recommended' | 'price-asc' | 'duration-asc';
export type RoomPreference = 'shared' | 'private';
export type PaymentMethod = 'mpesa' | 'card' | 'paypal';
export type PaymentPlan = 'deposit' | 'full';

export interface PackageFilterCriteria {
  category: PackageCategory | 'All';
  maxDays: number | null;
  query: string;
  sortBy: SortOption;
}

export interface EstimateInput {
  priceUsd: number;
  privateUpgradePerGuestUsd: number;
  travelers: number;
  roomPreference: RoomPreference;
}

export interface EstimateResult {
  perGuestUsd: number;
  subtotalUsd: number;
  upgradeUsd: number;
  totalUsd: number;
  depositUsd: number;
}

export interface BookingFormData {
  fullName: string;
  phone: string;
  email: string;
  packageId: string;
  travelDate: string;
  travelers: number;
  roomPreference: RoomPreference;
  message: string;
}

export interface BookingValidationErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  packageId?: string;
  travelDate?: string;
  travelers?: string;
}

export function filterAndSortPackages(
  packages: TourPackage[],
  criteria: PackageFilterCriteria
): TourPackage[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();

  const filtered = packages.filter((pkg) => {
    if (criteria.category !== 'All' && pkg.category !== criteria.category) {
      return false;
    }
    if (criteria.maxDays !== null && pkg.days > criteria.maxDays) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const searchable = `${pkg.title} ${pkg.regionLabel} ${pkg.category} ${pkg.summary}`.toLowerCase();
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  if (criteria.sortBy === 'price-asc') {
    return [...filtered].sort((a, b) => a.priceUsd - b.priceUsd);
  }
  if (criteria.sortBy === 'duration-asc') {
    return [...filtered].sort((a, b) => a.days - b.days);
  }
  return filtered;
}

export function filterDestinations(
  destinations: DestinationHighlight[],
  category: DestinationCategory | 'All'
): DestinationHighlight[] {
  if (category === 'All') return destinations;
  return destinations.filter((d) => d.category === category);
}

export function calculateSafariEstimate(input: EstimateInput): EstimateResult {
  const safeTravelers = Math.max(1, Math.min(20, Math.floor(input.travelers)));
  const perGuestUsd = Math.round(input.priceUsd);
  const subtotalUsd = perGuestUsd * safeTravelers;
  const upgradeUsd =
    input.roomPreference === 'private'
      ? Math.round(input.privateUpgradePerGuestUsd * safeTravelers)
      : 0;
  const totalUsd = subtotalUsd + upgradeUsd;
  const depositUsd = Math.round(totalUsd * 0.3);

  return {
    perGuestUsd,
    subtotalUsd,
    upgradeUsd,
    totalUsd,
    depositUsd,
  };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function validateBooking(
  data: BookingFormData,
  language: LanguageCode = 'en'
): {
  isValid: boolean;
  errors: BookingValidationErrors;
} {
  const errors: BookingValidationErrors = {};
  const messages = getTranslations(language).booking.validation;

  if (data.fullName.trim().length < 2) {
    errors.fullName = messages.fullName;
  }

  const digitsOnly = data.phone.replace(/[^\d+]/g, '');
  if (digitsOnly.length < 7) {
    errors.phone = messages.phone;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(data.email.trim())) {
    errors.email = messages.email;
  }

  if (!data.packageId.trim()) {
    errors.packageId = messages.packageId;
  }

  if (!data.travelDate.trim()) {
    errors.travelDate = messages.travelDate;
  }

  if (!Number.isInteger(data.travelers) || data.travelers < 1 || data.travelers > 20) {
    errors.travelers = messages.travelers;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatWhatsAppMessage(
  data: BookingFormData,
  packageLabel: string
): string {
  return [
    'Hello Cradle and Trails Tours! I want to book:',
    `Name: ${data.fullName.trim()}`,
    `Phone: ${data.phone.trim()}`,
    `Email: ${data.email.trim()}`,
    `Package: ${packageLabel}`,
    `Date: ${data.travelDate}`,
    `Travelers: ${data.travelers} (${data.roomPreference === 'private' ? 'Private Rooming' : 'Shared Twin'})`,
    `Message: ${data.message.trim() || 'Looking forward to details and availability.'}`,
  ].join('\n');
}

export function buildWhatsAppBookingUrl(
  data: BookingFormData,
  packageLabel: string
): string {
  const text = formatWhatsAppMessage(data, packageLabel);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppPaymentUrl(params: {
  guestName: string;
  phone: string;
  packageLabel: string;
  amountUsd: number;
  method: PaymentMethod;
  plan: PaymentPlan;
  referenceId: string;
  currency?: CurrencyCode;
}): string {
  const methodLabel =
    params.method === 'mpesa'
      ? 'M-Pesa'
      : params.method === 'card'
        ? 'Card / Bank'
        : 'PayPal';
  const planLabel = params.plan === 'deposit' ? '30% Deposit' : 'Full Payment';
  const activeCurrency = params.currency ?? 'USD';
  const formattedAmount =
    activeCurrency === 'USD'
      ? formatUsd(params.amountUsd)
      : `${formatCurrency(params.amountUsd, activeCurrency)} (${formatUsd(params.amountUsd)} USD)`;

  const text = [
    'Hello Cradle and Trails Tours! PAYMENT REQUEST:',
    `Reference: ${params.referenceId}`,
    `Name: ${params.guestName.trim()}`,
    `Phone: ${params.phone.trim() || 'Not provided'}`,
    `Package: ${params.packageLabel}`,
    `Plan: ${planLabel}`,
    `Amount: ${formattedAmount}`,
    `Method: ${methodLabel}`,
    'Please share payment confirmation details.',
  ].join('\n');
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function generateBookingRef(
  packageId: string,
  fullName: string,
  seedNumber: number
): string {
  const prefix = packageId.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, 'C') || 'SAF';
  const nameCode =
    fullName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 2) || 'CT';
  const digits = String((Math.abs(seedNumber) % 9000) + 1000);
  return `CT-${prefix}-${nameCode}${digits}`;
}

export interface AutoBookingPayload {
  name: string;
  phone: string;
  email: string;
  package: string;
  date: string;
  travelers: string;
  message: string;
}

export interface AutoBookingResponse {
  syncedToSheet: boolean;
  bookingId: string;
  totalUsd: number;
  depositUsd: number;
}

export function buildAutoBookingPayload(
  data: BookingFormData,
  pkg?: TourPackage
): AutoBookingPayload {
  const packageKey = pkg
    ? pkg.appsScriptKey
    : 'Serengeti Tanzania - $950';
  const roomNote =
    data.roomPreference === 'private' ? 'Private Rooming' : 'Shared Twin';
  const trimmedMsg = data.message.trim();
  const fullMessage = trimmedMsg ? `${trimmedMsg} (${roomNote})` : roomNote;

  return {
    name: data.fullName.trim(),
    phone: data.phone.trim(),
    email: data.email.trim(),
    package: packageKey,
    date: data.travelDate.trim(),
    travelers: String(Math.max(1, Math.min(20, Math.floor(data.travelers)))),
    message: fullMessage,
  };
}

export async function submitAutoBooking(params: {
  webhookUrl?: string;
  payload: AutoBookingPayload;
  fallbackBookingId: string;
  fallbackTotalUsd: number;
  fallbackDepositUsd: number;
}): Promise<AutoBookingResponse> {
  const cleanUrl = params.webhookUrl?.trim() ?? '';
  if (!cleanUrl) {
    return {
      syncedToSheet: false,
      bookingId: params.fallbackBookingId,
      totalUsd: params.fallbackTotalUsd,
      depositUsd: params.fallbackDepositUsd,
    };
  }

  try {
    const response = await fetch(cleanUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(params.payload),
    });
    if (response.ok) {
      const json = (await response.json()) as {
        result?: string;
        bookingId?: string;
        total?: number;
        deposit?: number;
      };
      if (json.result === 'success' && json.bookingId) {
        return {
          syncedToSheet: true,
          bookingId: json.bookingId,
          totalUsd:
            typeof json.total === 'number' && json.total > 0
              ? json.total
              : params.fallbackTotalUsd,
          depositUsd:
            typeof json.deposit === 'number' && json.deposit > 0
              ? json.deposit
              : params.fallbackDepositUsd,
        };
      }
    }
  } catch {
    // Gracefully fall back to deterministic booking dossier + WhatsApp dispatch if webhook is unreachable.
  }

  return {
    syncedToSheet: false,
    bookingId: params.fallbackBookingId,
    totalUsd: params.fallbackTotalUsd,
    depositUsd: params.fallbackDepositUsd,
  };
}

export type LanguageCode = 'en' | 'sw' | 'fr' | 'de';

export const CURRENCY_RATES = DEFAULT_CURRENCY_RATES;

export interface PromoResult {
  isApplied: boolean;
  code: string;
  discountUsd: number;
  finalUsd: number;
}

export function applyPromoDiscount(amountUsd: number, rawCode: string): PromoResult {
  const normalized = rawCode.trim().toUpperCase();
  if (normalized === 'CRADLE10') {
    const discountUsd = Math.round(amountUsd * 0.1);
    return {
      isApplied: true,
      code: 'CRADLE10',
      discountUsd,
      finalUsd: Math.max(0, amountUsd - discountUsd),
    };
  }
  return {
    isApplied: false,
    code: normalized,
    discountUsd: 0,
    finalUsd: amountUsd,
  };
}

export interface CalendarDay {
  dateStr: string;
  dayNumber: number;
  weekdayIndex: number; // 0 = Sunday .. 6 = Saturday
  status: 'available' | 'booked';
}

export function buildCalendarMonth(
  year: number,
  monthOneBased: number,
  bookedDates: string[]
): CalendarDay[] {
  const daysInMonth = new Date(year, monthOneBased, 0).getDate();
  const bookedSet = new Set(bookedDates);
  const monthStr = String(monthOneBased).padStart(2, '0');
  const days: CalendarDay[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dayStr = String(day).padStart(2, '0');
    const dateStr = `${year}-${monthStr}-${dayStr}`;
    const weekdayIndex = new Date(year, monthOneBased - 1, day).getDay();
    days.push({
      dateStr,
      dayNumber: day,
      weekdayIndex,
      status: bookedSet.has(dateStr) ? 'booked' : 'available',
    });
  }
  return days;
}

export interface HeroCopy {
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  ctaBook: string;
  ctaExplore: string;
  paymentsNote: string;
}

export const HERO_TRANSLATIONS: Record<LanguageCode, HeroCopy> = {
  en: {
    eyebrow: 'Kenya · Tanzania · East African Coast',
    titleLine1: 'Best of Kenya & Tanzania',
    titleLine2: 'Bush, Beach & Serengeti.',
    subtitle:
      'From Maasai Mara river crossings to Diani’s white sands and Serengeti’s endless plains — tailor-made journeys led by veteran local guides.',
    ctaBook: 'Book & Pay Now',
    ctaExplore: 'Explore Packages',
    paymentsNote: 'M-Pesa · Card · PayPal · Bank Transfer',
  },
  sw: {
    eyebrow: 'Kenya · Tanzania · Pwani ya Afrika Mashariki',
    titleLine1: 'Bora za Kenya & Tanzania',
    titleLine2: 'Mbugani, Pwani & Serengeti.',
    subtitle:
      'Kutoka Maasai Mara hadi fukwe za Diani hadi Serengeti — tunatengeneza safari za kipekee na waongozaji wazoefu wa hapa.',
    ctaBook: 'Weka Nafasi Sasa',
    ctaExplore: 'Chunguza Vifurushi',
    paymentsNote: 'M-Pesa · Kadi · PayPal · Benki',
  },
  fr: {
    eyebrow: 'Kenya · Tanzanie · Côte Est-Africaine',
    titleLine1: 'Le Meilleur du Kenya & Tanzanie',
    titleLine2: 'Brousse, Plage & Serengeti.',
    subtitle:
      'De Maasai Mara aux plages de Diani et aux plaines du Serengeti — nous créons des safaris inoubliables avec des guides locaux.',
    ctaBook: 'Réserver & Payer',
    ctaExplore: 'Voir les Circuits',
    paymentsNote: 'M-Pesa · Carte · PayPal · Virement',
  },
  de: {
    eyebrow: 'Kenia · Tansania · Ostafrikanische Küste',
    titleLine1: 'Das Beste aus Kenia & Tansania',
    titleLine2: 'Busch, Strand & Serengeti.',
    subtitle:
      'Von der Maasai Mara bis Diani Beach und Serengeti — maßgeschneiderte Safaris mit erfahrenen lokalen Guides.',
    ctaBook: 'Jetzt Buchen & Zahlen',
    ctaExplore: 'Pakete Entdecken',
    paymentsNote: 'M-Pesa · Karte · PayPal · Überweisung',
  },
};

export type PageSectionId =
  | 'home'
  | 'packages'
  | 'saved-trips'
  | 'calendar'
  | 'destinations'
  | 'maps'
  | 'carbon'
  | 'about'
  | 'leadership'
  | 'reviews'
  | 'requirements'
  | 'packing'
  | 'gallery'
  | 'blog'
  | 'ai-agent'
  | 'faq'
  | 'book';

export interface ConciergeContext {
  section: PageSectionId;
  selectedPackageTitle?: string;
  selectedPackagePriceUsd?: number;
  savedPackageTitles: string[];
  activeFilterCategory: string;
  travelers: number;
  travelDate: string;
  currency?: CurrencyCode;
  language?: LanguageCode;
}

export interface ConciergeQuickPrompt {
  id: string;
  label: string;
  message: string;
}

export function getSectionDisplayName(
  section: PageSectionId,
  language: LanguageCode = 'en'
): string {
  return getTranslations(language).concierge.sectionNames[section];
}

export function buildConciergeDefaultMessage(ctx: ConciergeContext): string {
  const lang = ctx.language ?? 'en';
  const currency = ctx.currency ?? 'USD';
  const datePart = ctx.travelDate ? ctx.travelDate : '';

  if (lang === 'sw') {
    const groupText = `${ctx.travelers} ${ctx.travelers === 1 ? 'msafiri' : 'wasafiri'}`;
    const whenPart = datePart ? ` karibu na ${datePart}` : '';
    const savedPart =
      ctx.savedPackageTitles.length > 0
        ? ` Vifurushi vilivyohifadhiwa: ${ctx.savedPackageTitles.join(', ')}.`
        : '';

    switch (ctx.section) {
      case 'packages': {
        const pkgText = ctx.selectedPackageTitle
          ? `${ctx.selectedPackageTitle}${ctx.selectedPackagePriceUsd ? ` (${formatCurrency(ctx.selectedPackagePriceUsd, currency)})` : ''}`
          : 'vifurushi vyenu vya safari 2026/2027';
        return `Habari Cradle and Trails Tours! Ninatazama ${pkgText} kwa ${groupText}${whenPart}.${savedPart} Je, nafasi zipo na amana ya 30% inakubaliwa?`;
      }
      case 'calendar':
        return `Habari Cradle and Trails Tours! Ninaangalia Kalenda ya Upatikanaji${datePart ? ` kwa tarehe ${datePart}` : ''} kwa ${groupText}. Tunaweza kufunga tarehe hii kwa amana ya 30%?`;
      case 'maps':
        return `Habari Cradle and Trails Tours! Ninaangalia Ramani za Safari kati ya Serengeti, Maasai Mara, Amboseli na Diani kwa ${groupText}${whenPart}. Unaweza kupendekeza usafiri bora?`;
      case 'book': {
        const pkgLabel = ctx.selectedPackageTitle || 'safari ya Kenya/Tanzania';
        return `Habari Cradle and Trails Tours! Niko kwenye dawati la uhifadhi nikihitaji ${pkgLabel} kwa ${groupText}${whenPart}.${savedPart} Naomba msaada wa malipo.`;
      }
      case 'requirements':
        return `Habari Cradle and Trails Tours! Ninakagua Orodha ya Masharti Muhimu ya Safari (eTA ya Kenya, Visa ya Tanzania, Homa ya Manjano & mizigo 15 kg) kwa ${groupText}${whenPart}. Unaweza kunishauri kulingana na uraia wangu?`;
      case 'packing':
        return `Habari Cradle and Trails Tours! Ninatayarisha Orodha ya Mizigo (Smart Packing Assistant) kwa ${groupText}${whenPart}.${savedPart} Je, kuna ushauri wa ziada kuhusu dawa za malaria, adapta ya Type G, au begi la kilo 15?`;
      case 'gallery':
        return `Habari Cradle and Trails Tours! Ninatazama picha za safari na fukwe za Kenya na Tanzania kwa ${groupText}${whenPart}. Unaweza kupendekeza ratiba bora?`;
      case 'blog':
        return `Habari Cradle and Trails Tours! Ninasoma makala za Jarida la Safari za Afrika Mashariki kwa ${groupText}${whenPart}. Unaweza kunishauri kuhusu safari inayofaa?`;
      case 'ai-agent':
        return `Habari Cradle and Trails Tours! Nimepanga ratiba na Msaidizi wa Safari Mara kwa ${groupText}${whenPart}.${savedPart} Unaweza kuthibitisha upatikanaji?`;
      case 'reviews':
        return `Habari Cradle and Trails Tours! Ninasoma maoni ya wasafiri wengine na ninapanga safari kwa ${groupText}${whenPart}.`;
      case 'saved-trips':
        return `Habari Cradle and Trails Tours! Ninakagua safari zangu zilizohifadhiwa kwa ${groupText}${whenPart}.${savedPart} Kipi kinafaa zaidi kwa tarehe hizi?`;
      case 'leadership':
        return `Habari Cradle and Trails Tours! Ninapitia timu ya uongozi huko Mombasa na ningependa kupanga safari kwa ${groupText}${whenPart}.${savedPart}`;
      default:
        return `Habari Cradle and Trails Tours! Ninachunguza Cradle and Trails Tours kwa ${groupText}${whenPart}.${savedPart} Unaweza kunisaidia kuchagua ratiba bora ya safari au pwani?`;
    }
  }

  if (lang === 'fr') {
    const groupText = `${ctx.travelers} ${ctx.travelers === 1 ? 'voyageur' : 'voyageurs'}`;
    const whenPart = datePart ? ` autour du ${datePart}` : '';
    const savedPart =
      ctx.savedPackageTitles.length > 0
        ? ` Sélection enregistrée : ${ctx.savedPackageTitles.join(', ')}.`
        : '';

    switch (ctx.section) {
      case 'packages': {
        const pkgText = ctx.selectedPackageTitle
          ? `${ctx.selectedPackageTitle}${ctx.selectedPackagePriceUsd ? ` (${formatCurrency(ctx.selectedPackagePriceUsd, currency)})` : ''}`
          : 'vos circuits safari 2026/2027';
        return `Bonjour Cradle and Trails Tours ! Je consulte ${pkgText} pour ${groupText}${whenPart}.${savedPart} Pouvez-vous confirmer la disponibilité et l'acompte de 30 % ?`;
      }
      case 'calendar':
        return `Bonjour Cradle and Trails Tours ! Je consulte le calendrier des disponibilités${datePart ? ` pour le ${datePart}` : ''} pour ${groupText}. Peut-on bloquer cette date avec 30 % d'acompte ?`;
      case 'maps':
        return `Bonjour Cradle and Trails Tours ! J'explore vos cartes d'itinéraires entre le Serengeti, le Maasai Mara, Amboseli et Diani pour ${groupText}${whenPart}. Quels transferts conseillez-vous ?`;
      case 'carbon':
        return `Bonjour Cradle and Trails Tours ! J'évalue l'empreinte carbone et les compensations écologiques pour ${groupText}${whenPart}. Pouvons-nous ajouter l'option SGR Madaraka Express ?`;
      case 'book': {
        const pkgLabel = ctx.selectedPackageTitle || 'un safari Kenya/Tanzanie';
        return `Bonjour Cradle and Trails Tours ! Je suis prêt(e) à réserver ${pkgLabel} pour ${groupText}${whenPart}.${savedPart} Pouvez-vous m'aider pour le paiement ?`;
      }
      case 'requirements':
        return `Bonjour Cradle and Trails Tours ! Je vérifie les conditions essentielles de voyage (eTA Kenya, visa Tanzanie, fièvre jaune et bagage 15 kg) pour ${groupText}${whenPart}. Pouvez-vous me confirmer les documents requis ?`;
      case 'packing':
        return `Bonjour Cradle and Trails Tours ! Je prépare ma liste de bagages intelligente pour ${groupText}${whenPart}.${savedPart} Avez-vous des recommandations sur la prophylaxie antipaludique, les adaptateurs Type G ou la limite de 15 kg ?`;
      case 'gallery':
        return `Bonjour Cradle and Trails Tours ! J'admire votre galerie photo Kenya & Tanzanie pour ${groupText}${whenPart}. Quels itinéraires conseillez-vous ?`;
      case 'blog':
        return `Bonjour Cradle and Trails Tours ! Je lis votre Carnet de Terrain Est-Africain pour ${groupText}${whenPart}. Pouvez-vous me conseiller un circuit adapté ?`;
      case 'ai-agent':
        return `Bonjour Cradle and Trails Tours ! J'ai préparé une ébauche avec l'architecte IA Mara pour ${groupText}${whenPart}.${savedPart} Pouvez-vous confirmer la disponibilité ?`;
      case 'reviews':
        return `Bonjour Cradle and Trails Tours ! Je consulte les avis de vos voyageurs et je prépare un séjour pour ${groupText}${whenPart}.`;
      case 'saved-trips':
        return `Bonjour Cradle and Trails Tours ! Je compare mes voyages enregistrés pour ${groupText}${whenPart}.${savedPart} Lequel conseillez-vous ?`;
      case 'leadership':
        return `Bonjour Cradle and Trails Tours ! Je découvre votre équipe de direction à Mombasa et souhaite organiser un voyage pour ${groupText}${whenPart}.${savedPart}`;
      default:
        return `Bonjour Cradle and Trails Tours ! Je découvre vos circuits pour ${groupText}${whenPart}.${savedPart} Pouvez-vous m'aider à choisir le meilleur itinéraire safari ou plage ?`;
    }
  }

  if (lang === 'de') {
    const groupText = `${ctx.travelers} ${ctx.travelers === 1 ? 'Reisende(r)' : 'Reisende'}`;
    const whenPart = datePart ? ` um den ${datePart}` : '';
    const savedPart =
      ctx.savedPackageTitles.length > 0
        ? ` Merkliste: ${ctx.savedPackageTitles.join(', ')}.`
        : '';

    switch (ctx.section) {
      case 'packages': {
        const pkgText = ctx.selectedPackageTitle
          ? `${ctx.selectedPackageTitle}${ctx.selectedPackagePriceUsd ? ` (${formatCurrency(ctx.selectedPackagePriceUsd, currency)})` : ''}`
          : 'Ihre Safari-Pakete 2026/2027';
        return `Hallo Cradle and Trails Tours! Ich schaue mir ${pkgText} für ${groupText}${whenPart} an.${savedPart} Können Sie Verfügbarkeit und die 30-%-Anzahlung bestätigen?`;
      }
      case 'calendar':
        return `Hallo Cradle and Trails Tours! Ich prüfe den Verfügbitskalender${datePart ? ` für den ${datePart}` : ''} für ${groupText}. Können wir diesen Termin mit 30 % Anzahlung sichern?`;
      case 'maps':
        return `Hallo Cradle and Trails Tours! Ich sehe mir die Safari-Karten für Serengeti, Maasai Mara, Amboseli und Diani Beach für ${groupText}${whenPart} an. Welche Transfers empfehlen Sie?`;
      case 'carbon':
        return `Hallo Cradle and Trails Tours! Ich berechne den CO2-Fußabdruck & Eco-Ausgleich für ${groupText}${whenPart}. Können wir die umweltfreundliche SGR-Bahnoption einplanen?`;
      case 'book': {
        const pkgLabel = ctx.selectedPackageTitle || 'eine Kenia/Tansania-Safari';
        return `Hallo Cradle and Trails Tours! Ich möchte ${pkgLabel} für ${groupText}${whenPart} buchen.${savedPart} Können Sie mir bei der Zahlung helfen?`;
      }
      case 'requirements':
        return `Hallo Cradle and Trails Tours! Ich prüfe gerade die wichtigsten Reiseanforderungen (Kenia-eTA, Tansania-Visum, Gelbfieber-Nachweis & 15-kg-Gepäck) für ${groupText}${whenPart}. Können Sie mir sagen, was wir vorab benötigen?`;
      case 'packing':
        return `Hallo Cradle and Trails Tours! Ich erstelle meine smarte Packliste für ${groupText}${whenPart}.${savedPart} Haben Sie noch Tipps zu Malariaprophylaxe, Typ-G-Steckeradapter oder 15-kg-Weichgepäck?`;
      case 'gallery':
        return `Hallo Cradle and Trails Tours! Ich schaue mir Ihre Kenia- & Tansania-Fotogalerie für ${groupText}${whenPart} an. Welche Route empfehlen Sie?`;
      case 'blog':
        return `Hallo Cradle and Trails Tours! Ich lese gerade Ihren Ostafrika-Reiseratgeber für ${groupText}${whenPart}. Können Sie mir eine passende Safari vorschlagen?`;
      case 'ai-agent':
        return `Hallo Cradle and Trails Tours! Ich habe mit dem KI-Safari-Planer Mara eine Route für ${groupText}${whenPart} erstellt.${savedPart} Können Sie die Termine bestätigen?`;
      case 'reviews':
        return `Hallo Cradle and Trails Tours! Ich lese Ihre Gästebewertungen und plane eine Reise für ${groupText}${whenPart}.`;
      case 'saved-trips':
        return `Hallo Cradle and Trails Tours! Ich vergleiche gerade meine gemerkten Reisen für ${groupText}${whenPart}.${savedPart} Welche Route passt am besten?`;
      case 'leadership':
        return `Hallo Cradle and Trails Tours! Ich lese gerade über Ihr Führungsteam in Mombasa und möchte eine Reise für ${groupText}${whenPart} planen.${savedPart}`;
      default:
        return `Hallo Cradle and Trails Tours! Ich erkunde Ihre Touren für ${groupText}${whenPart}.${savedPart} Können Sie mir helfen, die passende Safari- oder Strandroute zu finden?`;
    }
  }

  const groupText = `${ctx.travelers} ${ctx.travelers === 1 ? 'traveler' : 'travelers'}`;
  const datePartEn = ctx.travelDate ? ` around ${ctx.travelDate}` : '';
  const savedPart =
    ctx.savedPackageTitles.length > 0
      ? ` Saved shortlist: ${ctx.savedPackageTitles.join(', ')}.`
      : '';

  switch (ctx.section) {
    case 'packages': {
      const pkgText = ctx.selectedPackageTitle
        ? `${ctx.selectedPackageTitle}${ctx.selectedPackagePriceUsd ? ` (${formatCurrency(ctx.selectedPackagePriceUsd, currency)})` : ''}`
        : ctx.activeFilterCategory !== 'All'
          ? `${ctx.activeFilterCategory} packages`
          : 'your 2026/2027 safari packages';
      return `Hello Cradle and Trails Tours! I'm browsing ${pkgText} for ${groupText}${datePartEn}.${savedPart} Could you confirm availability and 30% deposit options?`;
    }
    case 'calendar':
      return `Hello Cradle and Trails Tours! I'm checking the Live Availability Calendar${ctx.travelDate ? ` for ${ctx.travelDate}` : ''} for ${groupText}. Can we lock in this departure date with a 30% deposit?`;
    case 'destinations':
      return `Hello Cradle and Trails Tours! I'm looking at your East Africa Destinations directory for ${groupText}${datePartEn}. Could you share a custom route and KES/USD rates?`;
    case 'maps':
      return `Hello Cradle and Trails Tours! I'm exploring the Safari Route Maps across Serengeti, Maasai Mara, Amboseli, and Diani for ${groupText}${datePartEn}. Can you suggest the smoothest road or flight transfers?`;
    case 'carbon':
      return `Hello Cradle and Trails Tours! I'm reviewing the Carbon Footprint & Eco-Offset Planner for ${groupText}${datePartEn}. Could we include SGR rail or eco-offset projects in our itinerary?`;
    case 'gallery':
      return `Hello Cradle and Trails Tours! I'm viewing your Kenya & Tanzania trip gallery and would love recommendations for ${groupText}${datePartEn}.`;
    case 'blog':
      return `Hello Cradle and Trails Tours! I'm reading your East Africa Field Journal and would love tailored advice for ${groupText}${datePartEn}.`;
    case 'ai-agent':
      return `Hello Cradle and Trails Tours! I just drafted a trip idea with Mara (AI Safari Planner) for ${groupText}${datePartEn}.${savedPart} Could you help confirm lodge availability?`;
    case 'reviews':
      return `Hello Cradle and Trails Tours! I'm reading your guest testimonials and would love to plan a trip for ${groupText}${datePartEn}.`;
    case 'about':
      return `Hello Cradle and Trails Tours! I read about Cradle and Trails Tours and your guest reviews. Can we plan a trip for ${groupText}${datePartEn}?`;
    case 'leadership':
      return `Hello Cradle and Trails Tours! I'm reading about your Mombasa leadership team and would love to plan a safari or coastal retreat for ${groupText}${datePartEn}.${savedPart}`;
    case 'faq':
      return `Hello Cradle and Trails Tours! I'm checking your Booking FAQ and have a quick question about the 30% deposit, visas, or travel dates for ${groupText}.`;
    case 'requirements':
      return `Hello Cradle and Trails Tours! I'm reviewing your Essential Safari & Travel Requirements (Kenya eTA, Tanzania visa, Yellow Fever card, and 15 kg luggage) for ${groupText}${datePartEn}. Could you confirm what applies to our itinerary?`;
    case 'packing':
      return `Hello Cradle and Trails Tours! I'm preparing my Smart Packing Checklist for ${groupText}${datePartEn}.${savedPart} Could you confirm what's best regarding malaria medication, Type G plug adapters, or the 15 kg duffel limit?`;
    case 'saved-trips':
      return `Hello Cradle and Trails Tours! I'm comparing my Saved Trips shortlist for ${groupText}${datePartEn}.${savedPart} Which itinerary fits our travel window best?`;
    case 'book': {
      const pkgLabel = ctx.selectedPackageTitle || 'a custom Kenya/Tanzania safari';
      return `Hello Cradle and Trails Tours! I'm on the booking desk ready to reserve ${pkgLabel} for ${groupText}${datePartEn}.${savedPart} Can you assist with payment?`;
    }
    case 'home':
    default:
      return `Hello Cradle and Trails Tours! I'm exploring your safaris and beach packages for ${groupText}${datePartEn}.${savedPart} Could you help me pick the right safari or beach itinerary?`;
  }
}

export function getConciergeQuickPrompts(
  ctx: ConciergeContext
): ConciergeQuickPrompt[] {
  const lang = ctx.language ?? 'en';
  const prompts: ConciergeQuickPrompt[] = [];

  if (lang === 'sw') {
    if (ctx.savedPackageTitles.length > 0) {
      prompts.push({
        id: 'saved-shortlist',
        label: `Uliza kuhusu zilizohifadhiwa (${ctx.savedPackageTitles.length})`,
        message: `Habari Cradle and Trails Tours! Nimehifadhi vifurushi hivi: ${ctx.savedPackageTitles.join(', ')}. Kipi kinafaa zaidi kwa wasafiri ${ctx.travelers}?`,
      });
    }
    prompts.push(
      {
        id: 'best-season',
        label: 'Tarehe bora za uhamiaji & pwani',
        message: `Habari Cradle and Trails Tours! Je, ni miezi gani bora kwa Uhamiaji wa Serengeti/Maasai Mara na hali ya hewa Diani Beach?`,
      },
      {
        id: 'deposit-help',
        label: 'Msaada wa M-Pesa / amana ya 30%',
        message: `Habari Cradle and Trails Tours! Ningependa kujua jinsi ya kulipa amana ya 30% kupitia M-Pesa, Kadi au PayPal.`,
      },
      {
        id: 'private-safari',
        label: 'Omba bei ya 4x4 binafsi',
        message: `Habari Cradle and Trails Tours! Naomba bei ya safari ya gari la 4x4 binafsi kwa wasafiri ${ctx.travelers}${ctx.travelDate ? ` kuanzia ${ctx.travelDate}` : ''}.`,
      }
    );
    return prompts.slice(0, 3);
  }

  if (lang === 'fr') {
    if (ctx.savedPackageTitles.length > 0) {
      prompts.push({
        id: 'saved-shortlist',
        label: `Question sur ma sélection (${ctx.savedPackageTitles.length})`,
        message: `Bonjour Cradle and Trails Tours ! J'ai enregistré ces circuits : ${ctx.savedPackageTitles.join(', ')}. Lequel convient le mieux pour ${ctx.travelers} voyageurs ?`,
      });
    }
    prompts.push(
      {
        id: 'best-season',
        label: 'Meilleures dates migration & plage',
        message: `Bonjour Cradle and Trails Tours ! Quelles sont les meilleures périodes à venir pour la Grande Migration et Diani Beach ?`,
      },
      {
        id: 'deposit-help',
        label: 'Aide paiement & acompte 30 %',
        message: `Bonjour Cradle and Trails Tours ! Pouvez-vous me confirmer comment régler l'acompte de 30 % par Carte, PayPal ou M-Pesa ?`,
      },
      {
        id: 'private-safari',
        label: 'Devis 4x4 privé sur mesure',
        message: `Bonjour Cradle and Trails Tours ! Pouvez-vous me faire un devis pour un safari privé en Land Cruiser 4x4 pour ${ctx.travelers} voyageurs${ctx.travelDate ? ` dès le ${ctx.travelDate}` : ''} ?`,
      }
    );
    return prompts.slice(0, 3);
  }

  if (lang === 'de') {
    if (ctx.savedPackageTitles.length > 0) {
      prompts.push({
        id: 'saved-shortlist',
        label: `Frage zur Merkliste (${ctx.savedPackageTitles.length})`,
        message: `Hallo Cradle and Trails Tours! Ich habe diese Pakete gemerkt: ${ctx.savedPackageTitles.join(', ')}. Welches passt am besten für ${ctx.travelers} Reisende?`,
      });
    }
    prompts.push(
      {
        id: 'best-season',
        label: 'Beste Reisezeit Migration & Strand',
        message: `Hallo Cradle and Trails Tours! Wann sind die besten Termine für die Große Migration in Serengeti/Maasai Mara und Diani Beach?`,
      },
      {
        id: 'deposit-help',
        label: 'Hilfe zu 30 % Anzahlung & Zahlung',
        message: `Hallo Cradle and Trails Tours! Wie kann ich die 30-%-Anzahlung bequem per Karte, PayPal oder M-Pesa leisten?`,
      },
      {
        id: 'private-safari',
        label: 'Privates 4x4-Angebot anfragen',
        message: `Hallo Cradle and Trails Tours! Können Sie mir ein Angebot für eine private 4x4-Land-Cruiser-Safari für ${ctx.travelers} Personen${ctx.travelDate ? ` ab ${ctx.travelDate}` : ''} erstellen?`,
      }
    );
    return prompts.slice(0, 3);
  }

  if (ctx.savedPackageTitles.length > 0) {
    prompts.push({
      id: 'saved-shortlist',
      label: `Ask about saved (${ctx.savedPackageTitles.length})`,
      message: `Hello Cradle and Trails Tours! I saved these packages on your site: ${ctx.savedPackageTitles.join(', ')}. Which fits best for ${ctx.travelers} travelers${ctx.travelDate ? ` on ${ctx.travelDate}` : ''}?`,
    });
  }

  if (ctx.section === 'calendar') {
    prompts.push({
      id: 'hold-date',
      label: `Hold ${ctx.travelDate || 'Dec 2026'} departure`,
      message: `Hello Cradle and Trails Tours! Is ${ctx.travelDate || 'December 2026'} still open for ${ctx.travelers} travelers, and how can I send the 30% deposit to hold the rooms?`,
    });
  }

  if (ctx.section === 'maps') {
    prompts.push({
      id: 'route-logistics',
      label: 'Mara + Serengeti border transfers',
      message: `Hello Cradle and Trails Tours! Looking at the map, how long is the drive or flight between Maasai Mara, Serengeti, Amboseli, and Diani Beach?`,
    });
  }

  if (ctx.section === 'packages' || ctx.section === 'book') {
    const pkgName = ctx.selectedPackageTitle ?? 'Bush & Beach Combo';
    prompts.push({
      id: 'check-availability',
      label: `Check ${pkgName.split(',')[0]} dates`,
      message: `Hello Cradle and Trails Tours! Are there open dates for ${pkgName} for ${ctx.travelers} travelers${ctx.travelDate ? ` around ${ctx.travelDate}` : ''}?`,
    });
  }

  if (ctx.section === 'destinations' || ctx.section === 'gallery') {
    prompts.push({
      id: 'custom-route',
      label: 'Custom Mara + Diani route',
      message: `Hello Cradle and Trails Tours! Can you put together a custom Maasai Mara + Diani Beach itinerary with KES/USD pricing for ${ctx.travelers} travelers?`,
    });
  }

  if (ctx.section === 'faq' || ctx.section === 'book') {
    prompts.push({
      id: 'deposit-help',
      label: 'M-Pesa / 30% deposit help',
      message: `Hello Cradle and Trails Tours! I'd like to confirm how to pay the 30% booking deposit via M-Pesa, Card, or PayPal.`,
    });
  }

  if (prompts.length < 2) {
    prompts.push({
      id: 'best-season',
      label: 'Best migration & beach dates',
      message: `Hello Cradle and Trails Tours! When are the best upcoming dates for the Serengeti/Maasai Mara migration and Diani Beach weather?`,
    });
  }

  if (prompts.length < 3) {
    prompts.push({
      id: 'private-safari',
      label: 'Request private 4x4 quote',
      message: `Hello Cradle and Trails Tours! Could you quote a private 4x4 Land Cruiser safari for ${ctx.travelers} travelers${ctx.travelDate ? ` starting ${ctx.travelDate}` : ''}?`,
    });
  }

  return prompts.slice(0, 3);
}

export function buildConciergeWhatsAppUrl(message: string): string {
  const cleanMessage = message.trim() || 'Hello Cradle and Trails Tours! I want to book a safari.';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(cleanMessage)}`;
}

export function filterRequirements(
  items: EssentialRequirementItem[],
  scope: RequirementScope,
  category: RequirementCategory | 'all' = 'all'
): EssentialRequirementItem[] {
  return items.filter((item) => {
    const scopeMatches =
      scope === 'all'
        ? true
        : scope === 'kenya'
          ? item.scope === 'kenya' || item.scope === 'all'
          : item.scope === 'cross-border' || item.scope === 'kenya' || item.scope === 'all';
    if (!scopeMatches) return false;
    if (category !== 'all' && item.category !== category) return false;
    return true;
  });
}

export interface ReadinessSummary {
  completed: number;
  total: number;
  percent: number;
  remainingIds: string[];
}

export function calculateReadinessSummary(
  items: EssentialRequirementItem[],
  checkedIds: string[]
): ReadinessSummary {
  const checkedSet = new Set(checkedIds);
  const total = items.length;
  const remainingIds = items
    .filter((item) => !checkedSet.has(item.id))
    .map((item) => item.id);
  const completed = total - remainingIds.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    completed,
    total,
    percent,
    remainingIds,
  };
}

export function buildRequirementsWhatsAppMessage(params: {
  language: LanguageCode;
  scope: RequirementScope;
  remainingTitles: string[];
  travelers: number;
  travelDate: string;
}): string {
  const { language, scope, remainingTitles, travelers, travelDate } = params;
  const itemsText =
    remainingTitles.length > 0
      ? remainingTitles.join('; ')
      : language === 'sw'
        ? 'masharti yote yako tayari'
        : language === 'fr'
          ? 'tous les prérequis sont prêts'
          : language === 'de'
            ? 'alle Voraussetzungen geprüft'
            : 'all checklist items ready';

  if (language === 'sw') {
    const scopeText =
      scope === 'kenya'
        ? 'Kenya Pekee'
        : scope === 'cross-border'
          ? 'Kenya + Tanzania (Serengeti)'
          : 'Afrika Mashariki';
    return `Habari Cradle and Trails Tours! Ninapanga safari ya ${scopeText} kwa wasafiri ${travelers}${travelDate ? ` (${travelDate})` : ''}. Ningependa usaidizi kuhusu: ${itemsText}.`;
  }
  if (language === 'fr') {
    const scopeText =
      scope === 'kenya'
        ? 'Kenya Uniquement'
        : scope === 'cross-border'
          ? 'Kenya + Tanzanie (Serengeti)'
          : 'Afrique de l’Est';
    return `Bonjour Cradle and Trails Tours ! Je prépare un circuit ${scopeText} pour ${travelers} voyageurs${travelDate ? ` (${travelDate})` : ''}. Pouvez-vous me guider pour : ${itemsText} ?`;
  }
  if (language === 'de') {
    const scopeText =
      scope === 'kenya'
        ? 'Nur Kenia'
        : scope === 'cross-border'
          ? 'Kenia + Tansania (Serengeti)'
          : 'Ostafrika';
    return `Hallo Cradle and Trails Tours! Ich plane eine Reise (${scopeText}) für ${travelers} Personen${travelDate ? ` (${travelDate})` : ''}. Können Sie mir helfen bei: ${itemsText}?`;
  }

  const scopeText =
    scope === 'kenya'
      ? 'Kenya Safari & Coast'
      : scope === 'cross-border'
        ? 'Kenya + Tanzania (Serengeti)'
        : 'East Africa Safari & Coast';
  return `Hello Cradle and Trails Tours! I'm preparing for a ${scopeText} trip for ${travelers} travelers${travelDate ? ` (${travelDate})` : ''}. Could you advise on: ${itemsText}?`;
}

export const SAVED_PACKAGES_STORAGE_KEY = 'cradle_trails_saved_packages';

export function resolveSavedPackageIds(
  rawIds: unknown,
  packages: TourPackage[]
): string[] {
  if (!Array.isArray(rawIds)) return [];
  const validSet = new Set(packages.map((p) => p.id));
  const seen = new Set<string>();
  const resolved: string[] = [];

  for (const candidate of rawIds) {
    if (typeof candidate === 'string' && validSet.has(candidate) && !seen.has(candidate)) {
      seen.add(candidate);
      resolved.push(candidate);
    }
  }
  return resolved;
}

export function getSavedPackages(
  packages: TourPackage[],
  savedPackageIds: string[]
): TourPackage[] {
  const pkgMap = new Map(packages.map((pkg) => [pkg.id, pkg]));
  const seen = new Set<string>();
  const result: TourPackage[] = [];

  for (const id of savedPackageIds) {
    if (seen.has(id)) continue;
    const matched = pkgMap.get(id);
    if (matched) {
      seen.add(id);
      result.push(matched);
    }
  }
  return result;
}

export function buildSavedTripsWhatsAppMessage(params: {
  packages: TourPackage[];
  currency: CurrencyCode;
  language: LanguageCode;
  travelers: number;
  travelDate: string;
}): string {
  const { packages, currency, language, travelers, travelDate } = params;
  const localized = getTranslations(language).packages.items;
  const itemLines = packages.map((pkg) => {
    const title = localized[pkg.id]?.title ?? pkg.title;
    return `• ${title} (${formatCurrency(pkg.priceUsd, currency)}/guest)`;
  });
  const dateSuffix = travelDate ? ` (${travelDate})` : '';

  if (language === 'sw') {
    return [
      `Habari Cradle and Trails Tours! Hivi ni vifurushi nilivyohifadhi kwa wasafiri ${travelers}${dateSuffix}:`,
      ...itemLines,
      'Naomba ushauri wa ratiba bora na upatikanaji.',
    ].join('\n');
  }
  if (language === 'fr') {
    return [
      `Bonjour Cradle and Trails Tours ! Voici mes circuits enregistrés pour ${travelers} voyageurs${dateSuffix} :`,
      ...itemLines,
      'Pouvez-vous me conseiller la meilleure option et confirmer la disponibilité ?',
    ].join('\n');
  }
  if (language === 'de') {
    return [
      `Hallo Cradle and Trails Tours! Hier sind meine gemerkten Pakete für ${travelers} Reisende${dateSuffix}:`,
      ...itemLines,
      'Welche Route empfehlen Sie und wie ist die Verfügbarkeit?',
    ].join('\n');
  }

  return [
    `Hello Cradle and Trails Tours! Here are my Saved Trips for ${travelers} ${travelers === 1 ? 'traveler' : 'travelers'}${dateSuffix}:`,
    ...itemLines,
    'Could you share availability and recommend the best fit?',
  ].join('\n');
}


