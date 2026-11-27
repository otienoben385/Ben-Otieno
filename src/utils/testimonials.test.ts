import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEED_TESTIMONIALS,
  computeRatingSummary,
  createTestimonialEntry,
  filterAndSortTestimonials,
  sanitizeStoredTestimonials,
  toggleHelpfulVote,
  validateTestimonialInput,
} from './testimonials';

test('computeRatingSummary aggregates average rating, distribution buckets, and recommendation percentage', () => {
  const summary = computeRatingSummary(SEED_TESTIMONIALS);
  // Seed has 5x 5-star and 1x 4-star => 29 / 6 = 4.83 -> 4.8
  assert.equal(summary.totalCount, 6);
  assert.equal(summary.averageRating, 4.8);
  assert.equal(summary.recommendedPercent, 100);
  assert.equal(summary.distribution[0].stars, 5);
  assert.equal(summary.distribution[0].count, 5);
  assert.equal(summary.distribution[1].stars, 4);
  assert.equal(summary.distribution[1].count, 1);

  const empty = computeRatingSummary([]);
  assert.equal(empty.totalCount, 0);
  assert.equal(empty.averageRating, 0);
});

test('filterAndSortTestimonials filters by package and minRating and sorts cleanly', () => {
  const onlyFiveStars = filterAndSortTestimonials(SEED_TESTIMONIALS, {
    packageFilter: 'all',
    minRating: 5,
    sortBy: 'helpful',
  });
  assert.equal(onlyFiveStars.length, 5);
  assert.ok(onlyFiveStars[0].helpfulCount >= onlyFiveStars[1].helpfulCount);

  const safariOnly = filterAndSortTestimonials(SEED_TESTIMONIALS, {
    packageFilter: 'bush-safari',
    minRating: 0,
    sortBy: 'recent',
  });
  assert.equal(safariOnly.length, 1);
  assert.equal(safariOnly[0].id, 'rev-david-amboseli');
});

test('validateTestimonialInput enforces required fields and creates clean entries', () => {
  const bad = validateTestimonialInput({
    name: 'A',
    location: '',
    packageId: '',
    rating: 0,
    comment: 'Too short',
  });
  assert.equal(bad.isValid, false);
  assert.equal(bad.errors.name, 'name');
  assert.equal(bad.errors.location, 'location');
  assert.equal(bad.errors.packageId, 'packageId');
  assert.equal(bad.errors.rating, 'rating');
  assert.equal(bad.errors.comment, 'comment');

  const ok = validateTestimonialInput({
    name: 'Maya Patel',
    location: 'Nairobi, Kenya',
    packageId: 'bush-beach-combo',
    rating: 5,
    comment: 'Seamless Maasai Mara camp and Diani resort transfers with Cradle and Trails Tours.',
  });
  assert.equal(ok.isValid, true);

  const entry = createTestimonialEntry({
    name: 'Maya Patel',
    location: 'Nairobi, Kenya',
    packageId: 'bush-beach-combo',
    packageTitle: 'Bush & Beach Combo',
    rating: 5,
    travelMonth: 'November 2026',
    comment: 'Seamless Maasai Mara camp and Diani resort transfers with Cradle and Trails Tours.',
    idSeed: 4242,
    createdAtIso: '2026-11-20T12:00:00.000Z',
  });
  assert.equal(entry.id, 'rev-user-maya-patel-4242');
  assert.equal(entry.rating, 5);
  assert.equal(entry.verified, false);
});

test('toggleHelpfulVote increments/decrements once per user and sanitizeStoredTestimonials preserves user submissions', () => {
  const firstToggle = toggleHelpfulVote(SEED_TESTIMONIALS, [], 'rev-james-diani');
  const updatedJames = firstToggle.nextReviews.find((r) => r.id === 'rev-james-diani');
  assert.equal(updatedJames?.helpfulCount, 15);
  assert.deepEqual(firstToggle.nextVotedIds, ['rev-james-diani']);

  const secondToggle = toggleHelpfulVote(
    firstToggle.nextReviews,
    firstToggle.nextVotedIds,
    'rev-james-diani'
  );
  const revertedJames = secondToggle.nextReviews.find((r) => r.id === 'rev-james-diani');
  assert.equal(revertedJames?.helpfulCount, 14);
  assert.deepEqual(secondToggle.nextVotedIds, []);

  const customEntry = createTestimonialEntry({
    name: 'Lukas Weber',
    location: 'Switzerland',
    packageId: 'serengeti-tanzania',
    packageTitle: 'Serengeti, Tanzania',
    rating: 5,
    comment: 'Unforgettable Serengeti migration and attentive 4x4 guide.',
    idSeed: 999,
  });

  const restored = sanitizeStoredTestimonials([customEntry, { invalid: true }]);
  assert.equal(restored.length, SEED_TESTIMONIALS.length + 1);
  assert.equal(restored[0].name, 'Lukas Weber');
});
