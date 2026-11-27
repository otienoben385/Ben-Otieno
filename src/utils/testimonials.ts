export type TestimonialSortOption = 'recent' | 'highest' | 'helpful';

export interface CustomerTestimonial {
  id: string;
  name: string;
  location: string;
  packageId: string;
  packageTitle: string;
  rating: 1 | 2 | 3 | 4 | 5;
  travelMonth: string;
  comment: string;
  helpfulCount: number;
  verified: boolean;
  createdAtIso: string;
}

export interface RatingDistributionBucket {
  stars: 5 | 4 | 3 | 2 | 1;
  count: number;
  percent: number;
}

export interface RatingSummary {
  totalCount: number;
  averageRating: number;
  recommendedPercent: number;
  distribution: RatingDistributionBucket[];
}

export interface TestimonialFilterCriteria {
  packageFilter: string;
  minRating: number;
  sortBy: TestimonialSortOption;
}

export interface TestimonialInput {
  name: string;
  location: string;
  packageId: string;
  rating: number;
  comment: string;
  travelMonth?: string;
}

export interface TestimonialValidationErrors {
  name?: 'name';
  location?: 'location';
  packageId?: 'packageId';
  rating?: 'rating';
  comment?: 'comment';
}

export const TESTIMONIALS_STORAGE_KEY = 'cradle_trails_testimonials';
export const HELPFUL_VOTES_STORAGE_KEY = 'cradle_trails_helpful_votes';

export const SEED_TESTIMONIALS: CustomerTestimonial[] = [
  {
    id: 'rev-sarah-mara',
    name: 'Sarah M.',
    location: 'United States',
    packageId: 'kenya-tanzania-combo',
    packageTitle: 'Kenya & Tanzania Combo',
    rating: 5,
    travelMonth: 'August 2026',
    comment:
      'Maasai Mara was extraordinary. The Cradle and Trails Tours team and our driver-guide coordinated every detail from Nairobi airport pickup to our seamless Isebania 4x4 handover into the Serengeti.',
    helpfulCount: 18,
    verified: true,
    createdAtIso: '2026-09-04T10:15:00.000Z',
  },
  {
    id: 'rev-james-diani',
    name: 'James R.',
    location: 'United Kingdom',
    packageId: 'bush-beach-combo',
    packageTitle: 'Bush & Beach Combo',
    rating: 5,
    travelMonth: 'July 2026',
    comment:
      'Diani was a dream honeymoon after three dawn game drives in the Mara. Transparent pricing, fast Ukunda flight link, and warm hospitality throughout.',
    helpfulCount: 14,
    verified: true,
    createdAtIso: '2026-08-19T14:30:00.000Z',
  },
  {
    id: 'rev-amina-christmas',
    name: 'Amina K.',
    location: 'Kenya',
    packageId: 'christmas-package',
    packageTitle: 'Christmas Package',
    rating: 5,
    travelMonth: 'December 2025',
    comment:
      'Our family holiday trip was effortless—child-friendly safari pacing in Amboseli, punctual SGR transfers, and a memorable Christmas Eve coastal dinner in Diani.',
    helpfulCount: 11,
    verified: true,
    createdAtIso: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'rev-daniel-serengeti',
    name: 'Daniel W.',
    location: 'Germany',
    packageId: 'serengeti-tanzania',
    packageTitle: 'Serengeti, Tanzania',
    rating: 5,
    travelMonth: 'September 2026',
    comment:
      'Witnessing the Great Migration along the Mara River corridor with a veteran naturalist tracker was unforgettable. Every lodge exceeded expectations.',
    helpfulCount: 16,
    verified: true,
    createdAtIso: '2026-10-02T16:45:00.000Z',
  },
  {
    id: 'rev-claire-coastal',
    name: 'Claire D.',
    location: 'France',
    packageId: 'coastal-explorer',
    packageTitle: 'Coastal Explorer',
    rating: 5,
    travelMonth: 'October 2026',
    comment:
      'Sailing by traditional wooden dhow to Wasini Island and snorkeling with dolphins at Kisite Marine Park was the highlight of our Kenyan coast week.',
    helpfulCount: 9,
    verified: true,
    createdAtIso: '2026-10-28T11:20:00.000Z',
  },
  {
    id: 'rev-david-amboseli',
    name: 'David N.',
    location: 'Canada',
    packageId: 'bush-safari',
    packageTitle: 'Bush Safari',
    rating: 4,
    travelMonth: 'June 2026',
    comment:
      'Incredible sunrise elephant herds right beneath Kilimanjaro in Amboseli and red-dusted elephants in Tsavo. Road transfers were punctual—pack a warm fleece for 6 AM!',
    helpfulCount: 7,
    verified: true,
    createdAtIso: '2026-07-05T08:10:00.000Z',
  },
];

function clampRating(rating: number): 1 | 2 | 3 | 4 | 5 {
  const rounded = Math.round(rating);
  if (rounded <= 1) return 1;
  if (rounded === 2) return 2;
  if (rounded === 3) return 3;
  if (rounded === 4) return 4;
  return 5;
}

export function computeRatingSummary(reviews: CustomerTestimonial[]): RatingSummary {
  const counts: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  let sum = 0;
  let recommendedCount = 0;

  for (const rev of reviews) {
    const r = clampRating(rev.rating);
    counts[r] += 1;
    sum += r;
    if (r >= 4) {
      recommendedCount += 1;
    }
  }

  const totalCount = reviews.length;
  const averageRating =
    totalCount > 0 ? Math.round((sum / totalCount) * 10) / 10 : 0;
  const recommendedPercent =
    totalCount > 0 ? Math.round((recommendedCount / totalCount) * 100) : 0;

  const starOrder: Array<5 | 4 | 3 | 2 | 1> = [5, 4, 3, 2, 1];
  const distribution: RatingDistributionBucket[] = starOrder.map((stars) => ({
    stars,
    count: counts[stars],
    percent: totalCount > 0 ? Math.round((counts[stars] / totalCount) * 100) : 0,
  }));

  return {
    totalCount,
    averageRating,
    recommendedPercent,
    distribution,
  };
}

export function filterAndSortTestimonials(
  reviews: CustomerTestimonial[],
  criteria: TestimonialFilterCriteria
): CustomerTestimonial[] {
  const filtered = reviews.filter((rev) => {
    if (
      criteria.packageFilter &&
      criteria.packageFilter !== 'all' &&
      rev.packageId !== criteria.packageFilter
    ) {
      return false;
    }
    if (criteria.minRating > 0 && rev.rating < criteria.minRating) {
      return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (criteria.sortBy === 'helpful') {
      if (b.helpfulCount !== a.helpfulCount) {
        return b.helpfulCount - a.helpfulCount;
      }
      return b.createdAtIso.localeCompare(a.createdAtIso);
    }
    if (criteria.sortBy === 'highest') {
      if (b.rating !== a.rating) {
        return b.rating - a.rating;
      }
      return b.helpfulCount - a.helpfulCount;
    }
    return b.createdAtIso.localeCompare(a.createdAtIso);
  });
}

export function validateTestimonialInput(input: TestimonialInput): {
  isValid: boolean;
  errors: TestimonialValidationErrors;
} {
  const errors: TestimonialValidationErrors = {};

  if (input.name.trim().length < 2) {
    errors.name = 'name';
  }
  if (input.location.trim().length < 2) {
    errors.location = 'location';
  }
  if (!input.packageId.trim()) {
    errors.packageId = 'packageId';
  }
  if (!Number.isFinite(input.rating) || input.rating < 1 || input.rating > 5) {
    errors.rating = 'rating';
  }
  if (input.comment.trim().length < 12) {
    errors.comment = 'comment';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createTestimonialEntry(params: {
  name: string;
  location: string;
  packageId: string;
  packageTitle: string;
  rating: number;
  travelMonth?: string;
  comment: string;
  idSeed?: number;
  createdAtIso?: string;
}): CustomerTestimonial {
  const nowIso = params.createdAtIso ?? new Date().toISOString();
  const suffix = params.idSeed ?? Math.floor(Math.random() * 9000 + 1000);
  const slug =
    params.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 16) || 'guest';

  return {
    id: `rev-user-${slug}-${suffix}`,
    name: params.name.trim().slice(0, 60),
    location: params.location.trim().slice(0, 60),
    packageId: params.packageId.trim(),
    packageTitle: params.packageTitle.trim(),
    rating: clampRating(params.rating),
    travelMonth: params.travelMonth?.trim() || 'Recent Departure',
    comment: params.comment.trim().slice(0, 600),
    helpfulCount: 0,
    verified: false,
    createdAtIso: nowIso,
  };
}

export function sanitizeStoredTestimonials(raw: unknown): CustomerTestimonial[] {
  if (!Array.isArray(raw)) return SEED_TESTIMONIALS;
  const seedIds = new Set(SEED_TESTIMONIALS.map((r) => r.id));
  const customReviews: CustomerTestimonial[] = [];
  const mergedSeed: CustomerTestimonial[] = SEED_TESTIMONIALS.map((seed) => {
    const match = raw.find(
      (item): item is Record<string, unknown> =>
        Boolean(item && typeof item === 'object' && (item as Record<string, unknown>).id === seed.id)
    );
    if (!match) return seed;
    const helpfulCount =
      typeof match.helpfulCount === 'number' && match.helpfulCount >= 0
        ? Math.floor(match.helpfulCount)
        : seed.helpfulCount;
    return { ...seed, helpfulCount };
  });

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    if (
      typeof rec.id !== 'string' ||
      seedIds.has(rec.id) ||
      typeof rec.name !== 'string' ||
      typeof rec.location !== 'string' ||
      typeof rec.packageId !== 'string' ||
      typeof rec.packageTitle !== 'string' ||
      typeof rec.comment !== 'string' ||
      typeof rec.rating !== 'number'
    ) {
      continue;
    }
    customReviews.push({
      id: rec.id.slice(0, 64),
      name: rec.name.trim().slice(0, 60),
      location: rec.location.trim().slice(0, 60),
      packageId: rec.packageId.trim(),
      packageTitle: rec.packageTitle.trim(),
      rating: clampRating(rec.rating),
      travelMonth:
        typeof rec.travelMonth === 'string' && rec.travelMonth.trim()
          ? rec.travelMonth.trim().slice(0, 40)
          : 'Recent Departure',
      comment: rec.comment.trim().slice(0, 600),
      helpfulCount:
        typeof rec.helpfulCount === 'number' && rec.helpfulCount >= 0
          ? Math.floor(rec.helpfulCount)
          : 0,
      verified: Boolean(rec.verified),
      createdAtIso:
        typeof rec.createdAtIso === 'string' && rec.createdAtIso
          ? rec.createdAtIso
          : new Date().toISOString(),
    });
  }

  return [...customReviews, ...mergedSeed];
}

export function toggleHelpfulVote(
  reviews: CustomerTestimonial[],
  votedIds: string[],
  targetId: string
): { nextReviews: CustomerTestimonial[]; nextVotedIds: string[] } {
  const alreadyVoted = votedIds.includes(targetId);
  const nextVotedIds = alreadyVoted
    ? votedIds.filter((id) => id !== targetId)
    : [...votedIds, targetId];

  const nextReviews = reviews.map((rev) => {
    if (rev.id !== targetId) return rev;
    const delta = alreadyVoted ? -1 : 1;
    return {
      ...rev,
      helpfulCount: Math.max(0, rev.helpfulCount + delta),
    };
  });

  return { nextReviews, nextVotedIds };
}
