import { Bookmark, Check, FileText, RotateCcw } from 'lucide-react';
import type { PackageCategory, TourPackage } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import type { BrochureTarget } from '../utils/packageBrochure';
import {
  formatCurrency,
  type CurrencyCode,
  type PackageFilterCriteria,
  type SortOption,
} from '../utils/travelLogic';
import { EditorialImage } from './EditorialImage';
import { OptionalAddOnsCatalog } from './OptionalAddOnsCatalog';

interface PackagesSectionProps {
  packages: TourPackage[];
  totalCount: number;
  currency: CurrencyCode;
  travelers: number;
  criteria: PackageFilterCriteria;
  savedPackageIds: string[];
  selectedAddOnIds: string[];
  onUpdateCriteria: (patch: Partial<PackageFilterCriteria>) => void;
  onResetFilters: () => void;
  onSelectPackage: (pkg: TourPackage) => void;
  onOpenBrochure?: (target: BrochureTarget) => void;
  onToggleSavePackage: (pkgId: string) => void;
  onToggleAddOn: (addOnId: string) => void;
  onClearAddOns: () => void;
  onApplyAddOnsToBooking: () => void;
}

export function PackagesSection({
  packages,
  totalCount,
  currency,
  travelers,
  criteria,
  savedPackageIds,
  selectedAddOnIds,
  onUpdateCriteria,
  onResetFilters,
  onSelectPackage,
  onOpenBrochure,
  onToggleSavePackage,
  onToggleAddOn,
  onClearAddOns,
  onApplyAddOnsToBooking,
}: PackagesSectionProps) {
  const { t } = useI18n();
  const copy = t.packages;

  const categoryTabs: Array<{ value: PackageCategory | 'All'; label: string }> = [
    { value: 'All', label: copy.tabs.all },
    { value: 'Bush & Safari', label: copy.tabs.bush },
    { value: 'Coast & Beach', label: copy.tabs.coast },
    { value: 'Combo & Seasonal', label: copy.tabs.combo },
  ];

  const hasActiveFilters =
    criteria.category !== 'All' ||
    criteria.maxDays !== null ||
    criteria.query.trim().length > 0;

  return (
    <section
      id="packages"
      className="scroll-mt-20 py-12 lg:py-16 max-w-[1280px] mx-auto px-4 sm:px-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
            {copy.eyebrow}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0A1931] text-balance">
            {copy.heading}
          </h2>
          <p className="mt-2 text-sm text-slate-600 tabular-nums" data-testid="packages-count">
            {copy.showingCount(packages.length, totalCount, savedPackageIds.length)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label={copy.sortAriaLabel}
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            {categoryTabs.map((tab) => {
              const isActive = criteria.category === tab.value;
              return (
                <button
                  key={tab.value}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => onUpdateCriteria({ category: tab.value })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A1931] ${
                    isActive
                      ? 'bg-white text-[#0A1931] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A1931]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-packages" className="sr-only">
              {copy.sortAriaLabel}
            </label>
            <select
              id="sort-packages"
              value={criteria.sortBy}
              onChange={(e) =>
                onUpdateCriteria({ sortBy: e.target.value as SortOption })
              }
              className="h-9 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931]"
            >
              <option value="recommended">{copy.sortRecommended}</option>
              <option value="price-asc">{copy.sortPriceAsc}</option>
              <option value="duration-asc">{copy.sortDurationAsc}</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.reset}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {packages.length === 0 ? (
        <div
          data-testid="empty-packages-state"
          className="mt-10 py-16 px-6 text-center bg-white border border-slate-200 rounded-xl"
        >
          <h3 className="font-display text-2xl font-semibold text-[#0A1931] mb-2">
            {copy.emptyTitle}
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
            {copy.emptyDescription}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors cursor-pointer"
          >
            {copy.resetAll}
          </button>
        </div>
      ) : (
        <div
          data-testid="packages-grid"
          className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {packages.map((pkg) => {
            const localized = copy.items[pkg.id];
            const pkgTitle = localized?.title ?? pkg.title;
            const pkgRegion = localized?.regionLabel ?? pkg.regionLabel;
            const pkgDuration = localized?.durationLabel ?? pkg.durationLabel;
            const pkgPrefix = localized?.pricePrefix ?? pkg.pricePrefix;
            const pkgSummary = localized?.summary ?? pkg.summary;
            const pkgWindow = localized?.dateWindowLabel ?? pkg.dateWindowLabel;
            const isSaved = savedPackageIds.includes(pkg.id);
            const tagLabel = pkg.isBestSeller
              ? copy.bestSeller
              : pkg.isFeatured
                ? copy.featured
                : pkgWindow;

            return (
              <article
                key={pkg.id}
                data-testid={`package-card-${pkg.id}`}
                className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden transition-colors duration-150 hover:border-slate-300"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <EditorialImage
                    src={pkg.image}
                    alt={pkg.imageAlt}
                    titleFallback={pkgTitle}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </div>

                <div className="flex-1 p-6 flex flex-col">
                  {/* Zero-pill unboxed metadata */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-2">
                    <span className="font-medium text-slate-700">{pkgRegion}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{pkgDuration}</span>
                    {tagLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#8A6608]">{tagLabel}</span>
                      </>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-semibold text-[#0A1931] leading-snug mb-2">
                    {pkgTitle}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-1">
                    {pkgSummary}
                  </p>

                  <div className="pt-4 border-t border-slate-100 flex items-baseline justify-between gap-4 mb-4">
                    <div>
                      <span className="font-mono text-lg font-semibold text-[#0A1931] tabular-nums">
                        {pkgPrefix}
                        {formatCurrency(pkg.priceUsd, currency)}
                      </span>
                      <span className="text-xs text-slate-500"> {copy.perGuest}</span>
                    </div>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {copy.depositPrefix}{' '}
                      {formatCurrency(Math.round(pkg.priceUsd * 0.3), currency)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectPackage(pkg)}
                      aria-label={`${copy.bookAndPay}: ${pkgTitle}`}
                      className="flex-1 py-2.5 px-4 text-sm font-medium text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1931]"
                    >
                      {copy.bookAndPay} — {formatCurrency(pkg.priceUsd, currency)}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSavePackage(pkg.id)}
                      aria-pressed={isSaved}
                      aria-label={
                        isSaved
                          ? `${copy.saved}: ${pkgTitle}`
                          : `${copy.save}: ${pkgTitle}`
                      }
                      className={`py-2.5 px-3.5 inline-flex items-center justify-center gap-1.5 text-sm font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1931] ${
                        isSaved
                          ? 'bg-amber-50 border-[#8A6608] text-[#8A6608]'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>{copy.saved}</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-4 h-4" aria-hidden="true" />
                          <span>{copy.save}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {onOpenBrochure && (
                    <button
                      type="button"
                      data-testid={`package-pdf-btn-${pkg.id}`}
                      onClick={() =>
                        onOpenBrochure({ kind: 'standard', pkgId: pkg.id })
                      }
                      aria-label={t.brochure.buttonAria(pkgTitle)}
                      className="mt-2.5 w-full py-2 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0A1931] bg-[#FAF8F5] hover:bg-amber-50/70 border border-slate-200 hover:border-[#D4AF37] rounded-lg transition-colors cursor-pointer"
                    >
                      <FileText
                        className="w-3.5 h-3.5 text-[#8A6608]"
                        aria-hidden="true"
                      />
                      <span>{t.brochure.buttonLabel}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <OptionalAddOnsCatalog
        currency={currency}
        travelers={travelers}
        selectedAddOnIds={selectedAddOnIds}
        onToggleAddOn={onToggleAddOn}
        onClearAddOns={onClearAddOns}
        onApplyToBooking={onApplyAddOnsToBooking}
      />
    </section>
  );
}
