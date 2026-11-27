export type LoyaltyTierId = 'explorer' | 'silver' | 'gold' | 'platinum';

export type BookingHistorySource = 'booking_form' | 'checkout_modal';

export interface BookingHistoryEntry {
  referenceId: string;
  packageId: string;
  packageTitle: string;
  travelDate: string;
  travelers: number;
  totalUsd: number;
  createdAtIso: string;
  source: BookingHistorySource;
  referralCode?: string;
  referredByCode?: string;
  loyaltyPoints?: number;
}

export interface LoyaltyTierMilestone {
  id: LoyaltyTierId;
  minBookings: number;
  maxBookings: number | null;
  discountPct: number;
}

export interface LoyaltyTierStatus {
  tierId: LoyaltyTierId;
  tierLevel: number;
  bookingCount: number;
  discountPct: number;
  nextTierId: LoyaltyTierId | null;
  nextTierMinBookings: number | null;
  bookingsToNextTier: number;
  progressPercent: number;
  isReturningCustomer: boolean;
}

export const BOOKING_HISTORY_STORAGE_KEY = 'cradle_trails_booking_history';

export const LOYALTY_TIERS: LoyaltyTierMilestone[] = [
  { id: 'explorer', minBookings: 0, maxBookings: 0, discountPct: 0 },
  { id: 'silver', minBookings: 1, maxBookings: 2, discountPct: 5 },
  { id: 'gold', minBookings: 3, maxBookings: 4, discountPct: 10 },
  { id: 'platinum', minBookings: 5, maxBookings: null, discountPct: 15 },
];

export function resolveLoyaltyTier(rawCount: number): LoyaltyTierStatus {
  const bookingCount =
    Number.isFinite(rawCount) && rawCount > 0 ? Math.floor(rawCount) : 0;

  if (bookingCount >= 5) {
    return {
      tierId: 'platinum',
      tierLevel: 3,
      bookingCount,
      discountPct: 15,
      nextTierId: null,
      nextTierMinBookings: null,
      bookingsToNextTier: 0,
      progressPercent: 100,
      isReturningCustomer: true,
    };
  }

  if (bookingCount >= 3) {
    const progressPercent = Math.min(100, Math.round((bookingCount / 5) * 100));
    return {
      tierId: 'gold',
      tierLevel: 2,
      bookingCount,
      discountPct: 10,
      nextTierId: 'platinum',
      nextTierMinBookings: 5,
      bookingsToNextTier: 5 - bookingCount,
      progressPercent,
      isReturningCustomer: true,
    };
  }

  if (bookingCount >= 1) {
    const progressPercent = Math.min(100, Math.round((bookingCount / 5) * 100));
    return {
      tierId: 'silver',
      tierLevel: 1,
      bookingCount,
      discountPct: 5,
      nextTierId: 'gold',
      nextTierMinBookings: 3,
      bookingsToNextTier: 3 - bookingCount,
      progressPercent,
      isReturningCustomer: true,
    };
  }

  return {
    tierId: 'explorer',
    tierLevel: 0,
    bookingCount: 0,
    discountPct: 0,
    nextTierId: 'silver',
    nextTierMinBookings: 1,
    bookingsToNextTier: 1,
    progressPercent: 0,
    isReturningCustomer: false,
  };
}

export function sanitizeBookingHistory(raw: unknown): BookingHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const seenRefs = new Set<string>();
  const sanitized: BookingHistoryEntry[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Partial<BookingHistoryEntry>;
    const referenceId =
      typeof record.referenceId === 'string' ? record.referenceId.trim() : '';
    const packageId =
      typeof record.packageId === 'string' ? record.packageId.trim() : '';
    const packageTitle =
      typeof record.packageTitle === 'string' ? record.packageTitle.trim() : '';

    if (!referenceId || !packageId || !packageTitle || seenRefs.has(referenceId)) {
      continue;
    }

    seenRefs.add(referenceId);
    const totalUsd =
      typeof record.totalUsd === 'number' &&
      Number.isFinite(record.totalUsd) &&
      record.totalUsd >= 0
        ? Math.round(record.totalUsd)
        : 0;
    const referredByCode = normalizeReferralCode(record.referredByCode);
    const referralCode = normalizeReferralCode(record.referralCode);
    const loyaltyPoints =
      typeof record.loyaltyPoints === 'number' &&
      Number.isFinite(record.loyaltyPoints) &&
      record.loyaltyPoints >= 0
        ? Math.round(record.loyaltyPoints)
        : calculateBookingLoyaltyPoints({ totalUsd, referredByCode });

    sanitized.push({
      referenceId,
      packageId,
      packageTitle,
      travelDate:
        typeof record.travelDate === 'string' && record.travelDate.trim()
          ? record.travelDate.trim()
          : '2026-12-20',
      travelers:
        typeof record.travelers === 'number' &&
        Number.isFinite(record.travelers) &&
        record.travelers >= 1
          ? Math.min(20, Math.floor(record.travelers))
          : 1,
      totalUsd,
      createdAtIso:
        typeof record.createdAtIso === 'string' && record.createdAtIso.trim()
          ? record.createdAtIso.trim()
          : new Date(0).toISOString(),
      source:
        record.source === 'checkout_modal' ? 'checkout_modal' : 'booking_form',
      ...(referralCode ? { referralCode } : {}),
      ...(referredByCode ? { referredByCode } : {}),
      loyaltyPoints,
    });

    if (sanitized.length >= 25) break;
  }

  return sanitized;
}

export function appendBookingHistoryEntry(
  history: BookingHistoryEntry[],
  entry: BookingHistoryEntry
): BookingHistoryEntry[] {
  const cleanRef = entry.referenceId.trim();
  if (!cleanRef) return history;
  const referredByCode = normalizeReferralCode(entry.referredByCode);
  const referralCode = normalizeReferralCode(entry.referralCode);
  const enrichedEntry: BookingHistoryEntry = {
    ...entry,
    ...(referralCode ? { referralCode } : {}),
    ...(referredByCode ? { referredByCode } : {}),
    loyaltyPoints:
      typeof entry.loyaltyPoints === 'number' && Number.isFinite(entry.loyaltyPoints)
        ? Math.max(0, Math.round(entry.loyaltyPoints))
        : calculateBookingLoyaltyPoints({
            totalUsd: entry.totalUsd,
            referredByCode,
          }),
  };
  const deduped = history.filter((item) => item.referenceId !== cleanRef);
  return [enrichedEntry, ...deduped].slice(0, 25);
}

export function loadBookingHistory(): BookingHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BOOKING_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeBookingHistory(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveBookingHistory(history: BookingHistoryEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      BOOKING_HISTORY_STORAGE_KEY,
      JSON.stringify(history)
    );
  } catch {
    // Ignore storage access errors
  }
}

export const REFERRAL_CODE_STORAGE_KEY = 'cradle_trails_referral_code';
export const APPLIED_REFERRAL_STORAGE_KEY = 'cradle_trails_applied_referral';

export function normalizeReferralCode(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 24);
  return cleaned.length >= 4 ? cleaned : '';
}

export function generateTravelerReferralCode(
  seedName?: string,
  seedNumber = 2026
): string {
  const letters =
    (seedName ?? '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 4) || 'SAFR';
  const digits = String((Math.abs(Math.floor(seedNumber)) % 899) + 100);
  return `CRADLE-${letters}${digits}`;
}

export function buildReferralShareUrl(origin: string, code: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '') || 'https://cradletrailstours.com';
  const normalizedCode = normalizeReferralCode(code) || 'CRADLE-SAFR202';
  return `${cleanOrigin}/?ref=${encodeURIComponent(normalizedCode)}#book`;
}

export function extractReferralCodeFromSearch(search: string): string {
  if (!search) return '';
  try {
    const query = search.startsWith('?') ? search.slice(1) : search;
    const params = new URLSearchParams(query);
    return normalizeReferralCode(params.get('ref'));
  } catch {
    return '';
  }
}

export function calculateBookingLoyaltyPoints(params: {
  totalUsd: number;
  referredByCode?: string;
}): number {
  const safeTotal =
    Number.isFinite(params.totalUsd) && params.totalUsd > 0 ? params.totalUsd : 0;
  const basePoints = Math.max(25, Math.round(safeTotal / 10));
  const hasReferral = normalizeReferralCode(params.referredByCode).length >= 4;
  return basePoints + (hasReferral ? 150 : 0);
}

export interface LoyaltyPointsSummary {
  totalPoints: number;
  bookingCount: number;
  referredBookingsCount: number;
}

export function summarizeLoyaltyPoints(
  history: BookingHistoryEntry[]
): LoyaltyPointsSummary {
  let totalPoints = 0;
  let referredBookingsCount = 0;

  for (const entry of history) {
    const pts =
      typeof entry.loyaltyPoints === 'number' && Number.isFinite(entry.loyaltyPoints)
        ? Math.max(0, Math.round(entry.loyaltyPoints))
        : calculateBookingLoyaltyPoints({
            totalUsd: entry.totalUsd,
            referredByCode: entry.referredByCode,
          });
    totalPoints += pts;
    if (normalizeReferralCode(entry.referredByCode)) {
      referredBookingsCount += 1;
    }
  }

  return {
    totalPoints,
    bookingCount: history.length,
    referredBookingsCount,
  };
}
