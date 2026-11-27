import { useEffect } from 'react';
import {
  ArrowRight,
  Bookmark,
  MessageCircle,
  Trash2,
  X,
} from 'lucide-react';
import type { TourPackage } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  buildConciergeWhatsAppUrl,
  buildSavedTripsWhatsAppMessage,
  formatCurrency,
  type CurrencyCode,
} from '../utils/travelLogic';
import { EditorialImage } from './EditorialImage';

interface SavedTripsDrawerProps {
  isOpen: boolean;
  savedPackages: TourPackage[];
  currency: CurrencyCode;
  travelers: number;
  travelDate: string;
  onClose: () => void;
  onRemovePackage: (pkgId: string) => void;
  onClearAll: () => void;
  onSelectForCheckout: (pkg: TourPackage) => void;
  onSelectForBooking: (pkgId: string) => void;
  onBrowsePackages: () => void;
  onJumpToSection: () => void;
}

export function SavedTripsDrawer({
  isOpen,
  savedPackages,
  currency,
  travelers,
  travelDate,
  onClose,
  onRemovePackage,
  onClearAll,
  onSelectForCheckout,
  onSelectForBooking,
  onBrowsePackages,
  onJumpToSection,
}: SavedTripsDrawerProps) {
  const { language, t } = useI18n();
  const copy = t.savedTrips;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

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
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0A1931]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="saved-trips-drawer-title"
        data-testid="saved-trips-drawer"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg h-full bg-white border-l border-slate-200 shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#0A1931] text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#D4AF37] text-[#0A1931] inline-flex items-center justify-center shrink-0">
              <Bookmark className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="saved-trips-drawer-title"
                className="font-display text-lg font-semibold truncate"
              >
                {copy.heading}
              </h2>
              <p className="text-xs text-slate-300 tabular-nums">
                {copy.countBadge(savedPackages.length)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeAria}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {savedPackages.length === 0 ? (
            <div
              data-testid="saved-drawer-empty"
              className="py-12 px-5 text-center bg-slate-50 border border-slate-200 rounded-2xl space-y-4"
            >
              <div className="w-12 h-12 mx-auto rounded-full bg-white border border-slate-200 inline-flex items-center justify-center text-[#8A6608]">
                <Bookmark className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-xl font-semibold text-[#0A1931]">
                  {copy.emptyTitle}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {copy.emptyBody}
                </p>
              </div>
              <button
                type="button"
                onClick={onBrowsePackages}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors cursor-pointer"
              >
                <span>{copy.browsePackages}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {savedPackages.map((pkg) => {
                const localized = t.packages.items[pkg.id];
                const title = localized?.title ?? pkg.title;
                const region = localized?.regionLabel ?? pkg.regionLabel;
                const duration = localized?.durationLabel ?? pkg.durationLabel;
                const depositFormatted = formatCurrency(
                  Math.round(pkg.priceUsd * 0.3),
                  currency
                );

                return (
                  <li
                    key={pkg.id}
                    data-testid={`saved-drawer-item-${pkg.id}`}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
                  >
                    <div className="flex gap-3.5 items-start">
                      <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-200 shrink-0">
                        <EditorialImage
                          src={pkg.image}
                          alt={pkg.imageAlt}
                          titleFallback={title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] text-slate-500">
                              {region} · {duration}
                            </p>
                            <h3 className="font-display text-base font-semibold text-[#0A1931] truncate">
                              {title}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemovePackage(pkg.id)}
                            aria-label={`${copy.removeAriaPrefix}: ${title}`}
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                          <span className="font-mono text-sm font-semibold text-[#0A1931] tabular-nums">
                            {formatCurrency(pkg.priceUsd, currency)}
                          </span>
                          <span className="text-xs text-[#8A6608] tabular-nums">
                            {copy.perGuestDeposit(depositFormatted)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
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
                        className="py-2 px-3 text-xs font-semibold text-[#0A1931] bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        {copy.selectForBooking}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {savedPackages.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-2.5 shrink-0">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{copy.askBenWhatsApp(savedPackages.length)}</span>
            </a>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={onJumpToSection}
                className="text-xs font-medium text-[#0A1931] hover:text-[#8A6608] underline underline-offset-4 cursor-pointer"
              >
                {copy.jumpToSection}
              </button>
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs font-medium text-slate-600 hover:text-rose-700 cursor-pointer"
              >
                {copy.clearAll}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
