import { ArrowRight, Bookmark, Luggage, MessageCircle, Trash2 } from 'lucide-react';
import type { TourPackage } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  buildConciergeWhatsAppUrl,
  buildSavedTripsWhatsAppMessage,
  formatCurrency,
  type CurrencyCode,
} from '../utils/travelLogic';
import { EditorialImage } from './EditorialImage';

interface SavedTripsSectionProps {
  savedPackages: TourPackage[];
  currency: CurrencyCode;
  travelers: number;
  travelDate: string;
  onRemovePackage: (pkgId: string) => void;
  onClearAll: () => void;
  onSelectForCheckout: (pkg: TourPackage) => void;
  onSelectForBooking: (pkgId: string) => void;
}

export function SavedTripsSection({
  savedPackages,
  currency,
  travelers,
  travelDate,
  onRemovePackage,
  onClearAll,
  onSelectForCheckout,
  onSelectForBooking,
}: SavedTripsSectionProps) {
  const { language, t } = useI18n();
  const copy = t.savedTrips;

  if (savedPackages.length === 0) {
    return (
      <section
        id="saved-trips"
        data-testid="saved-trips-section"
        className="scroll-mt-20 max-w-[1280px] mx-auto px-4 sm:px-6 pb-10"
      >
        <div
          data-testid="saved-trips-empty-bar"
          className="px-5 py-4 bg-white border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#8A6608] inline-flex items-center justify-center shrink-0">
              <Bookmark className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#0A1931]">
                {copy.heading} · {copy.countBadge(0)}
              </p>
              <p className="text-xs text-slate-500">{copy.emptyShortHint}</p>
            </div>
          </div>

          <a
            href="#packages"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A1931] hover:text-[#8A6608] underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>{copy.browsePackages}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>
    );
  }

  const whatsappHref = buildConciergeWhatsAppUrl(
    buildSavedTripsWhatsAppMessage({
      packages: savedPackages,
      currency,
      language,
      travelers,
      travelDate,
    })
  );

  return (
    <section
      id="saved-trips"
      data-testid="saved-trips-section"
      className="scroll-mt-20 py-10 lg:py-14 bg-white border-t border-slate-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-1.5">
              {copy.eyebrow} · {copy.countBadge(savedPackages.length)}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0A1931]">
              {copy.heading}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="#packing"
              data-testid="saved-trips-packing-link"
              className="px-3.5 py-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A1931] bg-amber-50 border border-[#D4AF37]/60 hover:bg-amber-100/70 rounded-lg transition-colors whitespace-nowrap"
            >
              <Luggage className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
              <span>{t.nav.packing}</span>
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 inline-flex items-center gap-2 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{copy.askBenWhatsApp(savedPackages.length)}</span>
            </a>
            <button
              type="button"
              onClick={onClearAll}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:text-rose-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {copy.clearAll}
            </button>
          </div>
        </div>

        <div
          data-testid="saved-trips-grid"
          className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {savedPackages.map((pkg) => {
            const localized = t.packages.items[pkg.id];
            const title = localized?.title ?? pkg.title;
            const region = localized?.regionLabel ?? pkg.regionLabel;
            const duration = localized?.durationLabel ?? pkg.durationLabel;
            const summary = localized?.summary ?? pkg.summary;
            const depositFormatted = formatCurrency(
              Math.round(pkg.priceUsd * 0.3),
              currency
            );

            return (
              <article
                key={pkg.id}
                data-testid={`saved-section-card-${pkg.id}`}
                className="flex flex-col bg-slate-50 border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="p-4 flex gap-3.5 items-start">
                  <div className="w-24 h-20 rounded-lg overflow-hidden bg-slate-200 shrink-0">
                    <EditorialImage
                      src={pkg.image}
                      alt={pkg.imageAlt}
                      titleFallback={title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[11px] text-slate-500 truncate">
                        {region} · {duration}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemovePackage(pkg.id)}
                        aria-label={`${copy.removeAriaPrefix}: ${title}`}
                        className="p-1 rounded text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#0A1931] leading-snug">
                      {title}
                    </h3>
                    <div className="mt-1.5 flex items-baseline gap-2.5">
                      <span className="font-mono text-sm font-semibold text-[#0A1931] tabular-nums">
                        {formatCurrency(pkg.priceUsd, currency)}
                      </span>
                      <span className="text-xs text-[#8A6608] tabular-nums">
                        {copy.perGuestDeposit(depositFormatted)}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="px-4 text-xs text-slate-600 leading-relaxed line-clamp-2 flex-1">
                  {summary}
                </p>

                <div className="p-4 mt-2 grid grid-cols-2 gap-2 border-t border-slate-200/80 bg-white">
                  <button
                    type="button"
                    onClick={() => onSelectForCheckout(pkg)}
                    className="py-2 px-3 text-xs font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors cursor-pointer"
                  >
                    {copy.bookAndPay}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectForBooking(pkg.id)}
                    className="py-2 px-3 text-xs font-semibold text-[#0A1931] bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    {copy.selectForBooking}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
