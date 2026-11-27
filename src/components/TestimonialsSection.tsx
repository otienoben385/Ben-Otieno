import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  MessageSquarePlus,
  ShieldCheck,
  Star,
  ThumbsUp,
  X,
} from 'lucide-react';
import { GOOGLE_REVIEW_URL, TOUR_PACKAGES } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  HELPFUL_VOTES_STORAGE_KEY,
  SEED_TESTIMONIALS,
  TESTIMONIALS_STORAGE_KEY,
  computeRatingSummary,
  createTestimonialEntry,
  filterAndSortTestimonials,
  sanitizeStoredTestimonials,
  toggleHelpfulVote,
  validateTestimonialInput,
  type CustomerTestimonial,
  type TestimonialSortOption,
  type TestimonialValidationErrors,
} from '../utils/testimonials';

interface TestimonialsSectionProps {
  onBookFromTestimonial: (packageId: string, packageTitle: string) => void;
}

function loadInitialTestimonials(): CustomerTestimonial[] {
  if (typeof window === 'undefined') return SEED_TESTIMONIALS;
  try {
    const raw = window.localStorage.getItem(TESTIMONIALS_STORAGE_KEY);
    if (!raw) return SEED_TESTIMONIALS;
    return sanitizeStoredTestimonials(JSON.parse(raw));
  } catch {
    return SEED_TESTIMONIALS;
  }
}

function loadInitialHelpfulVotes(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HELPFUL_VOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function StarDisplay({
  rating,
  size = 'sm',
}: {
  rating: number;
  size?: 'sm' | 'md';
}) {
  const iconClass = size === 'md' ? 'w-5 h-5' : 'w-4 h-4';
  return (
    <div className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`${iconClass} ${
            value <= Math.round(rating)
              ? 'text-[#D4AF37] fill-[#D4AF37]'
              : 'text-slate-300'
          }`}
        />
      ))}
    </div>
  );
}

export function TestimonialsSection({
  onBookFromTestimonial,
}: TestimonialsSectionProps) {
  const { t } = useI18n();
  const copy = t.testimonials;

  const [reviews, setReviews] = useState<CustomerTestimonial[]>(() =>
    loadInitialTestimonials()
  );
  const [votedIds, setVotedIds] = useState<string[]>(() =>
    loadInitialHelpfulVotes()
  );

  const [packageFilter, setPackageFilter] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<TestimonialSortOption>('recent');

  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [packageId, setPackageId] = useState<string>(TOUR_PACKAGES[0].id);
  const [travelMonth, setTravelMonth] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [errors, setErrors] = useState<TestimonialValidationErrors>({});
  const [submittedNotice, setSubmittedNotice] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        TESTIMONIALS_STORAGE_KEY,
        JSON.stringify(reviews)
      );
    } catch {
      // Ignore storage failures
    }
  }, [reviews]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        HELPFUL_VOTES_STORAGE_KEY,
        JSON.stringify(votedIds)
      );
    } catch {
      // Ignore storage failures
    }
  }, [votedIds]);

  const summary = useMemo(() => computeRatingSummary(reviews), [reviews]);

  const visibleReviews = useMemo(
    () =>
      filterAndSortTestimonials(reviews, {
        packageFilter,
        minRating,
        sortBy,
      }),
    [reviews, packageFilter, minRating, sortBy]
  );

  const handleToggleHelpful = (reviewId: string) => {
    const result = toggleHelpfulVote(reviews, votedIds, reviewId);
    setReviews(result.nextReviews);
    setVotedIds(result.nextVotedIds);
  };

  const handleSubmitReview = (e: FormEvent) => {
    e.preventDefault();
    const check = validateTestimonialInput({
      name,
      location,
      packageId,
      rating,
      comment,
      travelMonth,
    });
    if (!check.isValid) {
      setErrors(check.errors);
      return;
    }

    const pkg = TOUR_PACKAGES.find((p) => p.id === packageId);
    const localizedTitle =
      t.packages.items[packageId]?.title ?? pkg?.title ?? 'Kenya & Tanzania Safari';

    const entry = createTestimonialEntry({
      name,
      location,
      packageId,
      packageTitle: localizedTitle,
      rating,
      travelMonth,
      comment,
    });

    setReviews((prev) => [entry, ...prev]);
    setName('');
    setLocation('');
    setTravelMonth('');
    setRating(5);
    setComment('');
    setErrors({});
    setFormOpen(false);
    setSubmittedNotice(true);
    setPackageFilter('all');
    setMinRating(0);
    setSortBy('recent');
  };

  return (
    <section
      id="reviews"
      data-testid="testimonials-section"
      className="scroll-mt-20 py-14 lg:py-18 max-w-[1280px] mx-auto px-4 sm:px-6 space-y-8"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-1.5">
            {copy.eyebrow}
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#0A1931] text-balance">
            {copy.heading}
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            {copy.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A1931] hover:text-[#8A6608] underline underline-offset-4 transition-colors"
          >
            <span>{t.about.leaveGoogleReview}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            data-testid="open-review-form-btn"
            onClick={() => {
              setFormOpen((prev) => !prev);
              setSubmittedNotice(false);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-[#0A1931] hover:bg-[#13294B] text-white transition-colors cursor-pointer"
          >
            {formOpen ? (
              <>
                <X className="w-4 h-4" aria-hidden="true" />
                <span>{copy.closeFormBtn}</span>
              </>
            ) : (
              <>
                <MessageSquarePlus className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>{copy.writeReviewBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {submittedNotice && (
        <div
          role="status"
          data-testid="review-submitted-banner"
          className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>{copy.submittedBanner}</span>
        </div>
      )}

      {/* Rating Score Summary + Interactive Distribution Breakdown */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-4 flex flex-col items-start gap-2 border-b lg:border-b-0 lg:border-r border-slate-200 pb-6 lg:pb-0 lg:pr-8">
          <div className="flex items-baseline gap-2">
            <span
              data-testid="reviews-average-score"
              className="font-display text-5xl font-semibold text-[#0A1931] tabular-nums"
            >
              {summary.averageRating.toFixed(1)}
            </span>
            <span className="text-sm font-medium text-slate-500">
              {copy.averageOutOfFive}
            </span>
          </div>
          <StarDisplay rating={summary.averageRating} size="md" />
          <p
            data-testid="reviews-total-count"
            className="text-xs sm:text-sm text-slate-600 mt-1"
          >
            {copy.basedOnReviews(summary.totalCount)}
          </p>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md mt-1">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copy.recommendedBadge(summary.recommendedPercent)}</span>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-2.5">
          {summary.distribution.map((bucket) => {
            const isSelected = minRating === bucket.stars;
            return (
              <button
                key={bucket.stars}
                type="button"
                data-testid={`star-bucket-${bucket.stars}`}
                onClick={() =>
                  setMinRating((prev) =>
                    prev === bucket.stars ? 0 : bucket.stars
                  )
                }
                className={`w-full flex items-center gap-3 px-2 py-1 rounded-lg transition-colors text-xs cursor-pointer ${
                  isSelected
                    ? 'bg-amber-50 ring-1 ring-[#D4AF37]'
                    : 'hover:bg-slate-50'
                }`}
              >
                <span className="w-12 text-left font-semibold text-[#0A1931] tabular-nums shrink-0">
                  {copy.starRowLabel(bucket.stars)}
                </span>
                <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#D4AF37] rounded-full transition-all duration-300"
                    style={{ width: `${bucket.percent}%` }}
                  />
                </div>
                <span className="w-16 text-right font-mono text-slate-600 tabular-nums shrink-0">
                  {bucket.count} ({bucket.percent}%)
                </span>
              </button>
            );
          })}
          {minRating > 0 && (
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => setMinRating(0)}
                className="text-xs font-semibold text-[#8A6608] hover:text-[#0A1931] underline underline-offset-2 cursor-pointer"
              >
                {copy.clearStarFilter}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Review Submission Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmitReview}
          data-testid="review-submission-form"
          noValidate
          className="bg-[#FAF8F5] border border-[#D4AF37]/60 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div>
            <h3 className="font-display text-xl font-semibold text-[#0A1931]">
              {copy.formTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {copy.formSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="review-name"
                className="text-xs font-semibold text-[#0A1931]"
              >
                {copy.nameLabel}
              </label>
              <input
                id="review-name"
                data-testid="review-input-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={copy.namePlaceholder}
                className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
              />
              {errors.name && (
                <span className="text-xs text-rose-700">{copy.validation.name}</span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="review-location"
                className="text-xs font-semibold text-[#0A1931]"
              >
                {copy.locationLabel}
              </label>
              <input
                id="review-location"
                data-testid="review-input-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={copy.locationPlaceholder}
                className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
              />
              {errors.location && (
                <span className="text-xs text-rose-700">
                  {copy.validation.location}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="review-package"
                className="text-xs font-semibold text-[#0A1931]"
              >
                {copy.packageLabel}
              </label>
              <select
                id="review-package"
                data-testid="review-input-package"
                value={packageId}
                onChange={(e) => setPackageId(e.target.value)}
                className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
              >
                {TOUR_PACKAGES.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {t.packages.items[pkg.id]?.title ?? pkg.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="review-month"
                className="text-xs font-semibold text-[#0A1931]"
              >
                {copy.travelMonthLabel}
              </label>
              <input
                id="review-month"
                data-testid="review-input-month"
                type="text"
                value={travelMonth}
                onChange={(e) => setTravelMonth(e.target.value)}
                placeholder={copy.travelMonthPlaceholder}
                className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[#0A1931]">
              {copy.ratingLabel}
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= rating;
                return (
                  <button
                    key={value}
                    type="button"
                    data-testid={`rating-star-${value}`}
                    aria-label={copy.starAria(value)}
                    aria-pressed={rating === value}
                    onClick={() => setRating(value)}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#D4AF37] transition-colors cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        active ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-slate-300'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs font-mono font-semibold text-[#0A1931]">
                {rating} / 5
              </span>
            </div>
            {errors.rating && (
              <span className="text-xs text-rose-700">{copy.validation.rating}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="review-comment"
              className="text-xs font-semibold text-[#0A1931]"
            >
              {copy.commentLabel}
            </label>
            <textarea
              id="review-comment"
              data-testid="review-input-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={copy.commentPlaceholder}
              className="p-3 text-sm bg-white border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
            />
            {errors.comment && (
              <span className="text-xs text-rose-700">{copy.validation.comment}</span>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              data-testid="submit-review-btn"
              className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] transition-colors cursor-pointer"
            >
              {copy.submitReviewBtn}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="reviews-package-filter"
              className="text-xs font-medium text-slate-600"
            >
              {copy.packageFilterLabel}
            </label>
            <select
              id="reviews-package-filter"
              data-testid="reviews-package-filter"
              value={packageFilter}
              onChange={(e) => setPackageFilter(e.target.value)}
              className="h-9 px-2.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
            >
              <option value="all">{copy.allPackagesOption}</option>
              {TOUR_PACKAGES.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {t.packages.items[pkg.id]?.title ?? pkg.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="reviews-min-rating"
              className="text-xs font-medium text-slate-600"
            >
              {copy.minRatingLabel}
            </label>
            <select
              id="reviews-min-rating"
              data-testid="reviews-min-rating"
              value={String(minRating)}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="h-9 px-2.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
            >
              <option value="0">{copy.allRatingsOption}</option>
              <option value="4">{copy.fourPlusOption}</option>
              <option value="5">{copy.fiveOnlyOption}</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="reviews-sort-select"
              className="text-xs font-medium text-slate-600"
            >
              {copy.sortLabel}
            </label>
            <select
              id="reviews-sort-select"
              data-testid="reviews-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as TestimonialSortOption)}
              className="h-9 px-2.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
            >
              <option value="recent">{copy.sortRecent}</option>
              <option value="highest">{copy.sortHighest}</option>
              <option value="helpful">{copy.sortHelpful}</option>
            </select>
          </div>
        </div>

        <span
          data-testid="reviews-showing-count"
          className="text-xs font-medium text-slate-600 tabular-nums"
        >
          {copy.showingReviewsCount(visibleReviews.length, reviews.length)}
        </span>
      </div>

      {/* Review Cards Grid */}
      {visibleReviews.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <p className="text-sm text-slate-600">{copy.emptyFilteredText}</p>
          <button
            type="button"
            onClick={() => {
              setPackageFilter('all');
              setMinRating(0);
              setSortBy('recent');
            }}
            className="px-4 py-2 text-xs font-semibold bg-[#0A1931] text-white rounded-lg cursor-pointer"
          >
            {copy.resetFiltersBtn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleReviews.map((rev) => {
            const hasVoted = votedIds.includes(rev.id);
            const localizedPkgTitle =
              t.packages.items[rev.packageId]?.title ?? rev.packageTitle;
            return (
              <article
                key={rev.id}
                data-testid="testimonial-card"
                className="p-6 bg-white border border-slate-200 rounded-xl flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <StarDisplay rating={rev.rating} />
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                        rev.verified
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-amber-50 text-[#8A6608]'
                      }`}
                    >
                      {rev.verified
                        ? copy.verifiedGuestBadge
                        : copy.communityGuestBadge}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    “{rev.comment}”
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div>
                    <div className="text-sm font-semibold text-[#0A1931]">
                      {rev.name} · {rev.location}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {localizedPkgTitle} · {rev.travelMonth}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      data-testid={`helpful-btn-${rev.id}`}
                      aria-pressed={hasVoted}
                      onClick={() => handleToggleHelpful(rev.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        hasVoted
                          ? 'bg-[#0A1931] text-[#D4AF37] border-[#0A1931]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {hasVoted ? copy.helpfulDoneBtn : copy.helpfulBtn} (
                        {rev.helpfulCount})
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onBookFromTestimonial(rev.packageId, localizedPkgTitle)
                      }
                      className="text-xs font-semibold text-[#8A6608] hover:text-[#0A1931] underline underline-offset-2 cursor-pointer"
                    >
                      {copy.bookSafariBtn}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
