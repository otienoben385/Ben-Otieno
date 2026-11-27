import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Compass,
  Download,
  FileText,
  Minus,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react';
import { TOUR_PACKAGES } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  MULTI_COUNTRY_CIRCUITS,
  buildMultiCountryBookingNote,
  type CircuitBudgetTier,
} from '../utils/multiCountry';
import {
  buildPackageBrochureData,
  downloadPackageBrochurePdf,
  type BrochureTarget,
} from '../utils/packageBrochure';
import {
  formatCurrency,
  type CurrencyCode,
  type RoomPreference,
} from '../utils/travelLogic';

interface BrochurePreviewModalProps {
  target: BrochureTarget | null;
  currency: CurrencyCode;
  promoCode: string;
  selectedAddOnIds: string[];
  initialTravelers?: number;
  initialRoomPreference?: RoomPreference;
  initialBudgetTier?: CircuitBudgetTier;
  onClose: () => void;
  onProceedToBooking: (params: {
    packageId: string;
    travelers: number;
    roomPreference: RoomPreference;
    bookingNote?: string;
  }) => void;
}

export function BrochurePreviewModal({
  target,
  currency,
  promoCode,
  selectedAddOnIds,
  initialTravelers = 2,
  initialRoomPreference = 'shared',
  initialBudgetTier = 'mid-range',
  onClose,
  onProceedToBooking,
}: BrochurePreviewModalProps) {
  const { language, t } = useI18n();
  const copy = t.brochure;

  const [travelers, setTravelers] = useState<number>(initialTravelers);
  const [roomPreference, setRoomPreference] =
    useState<RoomPreference>(initialRoomPreference);
  const [budgetTier, setBudgetTier] =
    useState<CircuitBudgetTier>(initialBudgetTier);
  const [downloaded, setDownloaded] = useState<boolean>(false);

  useEffect(() => {
    if (target) {
      setTravelers(Math.max(1, Math.min(20, Math.floor(initialTravelers || 2))));
      setRoomPreference(initialRoomPreference);
      setBudgetTier(initialBudgetTier);
      setDownloaded(false);
    }
  }, [target, initialTravelers, initialRoomPreference, initialBudgetTier]);

  useEffect(() => {
    if (!target) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [target, onClose]);

  const brochure = useMemo(() => {
    if (!target) return null;
    return buildPackageBrochureData({
      target,
      language,
      currency,
      travelers,
      roomPreference,
      promoCode,
      selectedAddOnIds,
      budgetTier,
    });
  }, [
    target,
    language,
    currency,
    travelers,
    roomPreference,
    promoCode,
    selectedAddOnIds,
    budgetTier,
  ]);

  if (!target || !brochure) return null;

  const handleDownloadPdf = () => {
    downloadPackageBrochurePdf(brochure, language);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 4000);
  };

  const handleBookNow = () => {
    if (target.kind === 'multi-country') {
      const circuit =
        MULTI_COUNTRY_CIRCUITS.find((c) => c.id === target.circuitId) ??
        MULTI_COUNTRY_CIRCUITS[0];
      const localized = t.multiCountry.items[circuit.id];
      const tierCopy = t.multiCountry.tiers[budgetTier];
      const bookingNote = buildMultiCountryBookingNote({
        theme: localized.theme,
        countries: localized.countries,
        duration: localized.duration,
        tierLabel: tierCopy.label,
        tierPriceUsd: brochure.pricing.basePerGuestUsd,
        currency,
        routeStops: localized.routeStops,
        borderHandover: localized.borderHandover,
        language,
      });
      onProceedToBooking({
        packageId: circuit.linkedPackageId,
        travelers,
        roomPreference,
        bookingNote,
      });
      return;
    }

    const validPkg =
      TOUR_PACKAGES.find((p) => p.id === target.pkgId) ?? TOUR_PACKAGES[0];
    onProceedToBooking({
      packageId: validPkg.id,
      travelers,
      roomPreference,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0A1931]/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="brochure-modal-title"
        data-testid="brochure-preview-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-white border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#0A1931] text-[#D4AF37] flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A6608]">
                {copy.modalTitle}
              </p>
              <h2
                id="brochure-modal-title"
                className="font-display text-lg sm:text-xl font-semibold text-[#0A1931] truncate"
              >
                {brochure.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            data-testid="brochure-close-btn"
            onClick={onClose}
            aria-label={copy.closeAria}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-[#0A1931] hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Live Quote Configuration Bar */}
        <div className="px-5 sm:px-6 py-3 bg-[#FAF8F5] border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <span className="text-xs font-semibold text-[#0A1931]">
            {copy.configureLabel}
          </span>

          <div className="flex flex-wrap items-center gap-3">
            {/* Travelers stepper */}
            <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-2 py-1">
              <span className="text-xs text-slate-500 pl-1">
                {copy.travelersLabel}:
              </span>
              <button
                type="button"
                data-testid="brochure-travelers-dec"
                aria-label="-"
                disabled={travelers <= 1}
                onClick={() => setTravelers((c) => Math.max(1, c - 1))}
                className="w-6 h-6 inline-flex items-center justify-center rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-3 h-3" aria-hidden="true" />
              </button>
              <span
                data-testid="brochure-travelers-count"
                className="font-mono text-xs font-semibold text-[#0A1931] w-5 text-center tabular-nums"
              >
                {travelers}
              </span>
              <button
                type="button"
                data-testid="brochure-travelers-inc"
                aria-label="+"
                disabled={travelers >= 20}
                onClick={() => setTravelers((c) => Math.min(20, c + 1))}
                className="w-6 h-6 inline-flex items-center justify-center rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>

            {target.kind === 'multi-country' ? (
              <div className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-lg">
                {(['mid-range', 'luxury'] as const).map((tierKey) => {
                  const active = budgetTier === tierKey;
                  return (
                    <button
                      key={tierKey}
                      type="button"
                      data-testid={`brochure-tier-${tierKey}`}
                      aria-pressed={active}
                      onClick={() => setBudgetTier(tierKey)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0A1931] text-white'
                          : 'text-slate-600 hover:text-[#0A1931]'
                      }`}
                    >
                      {t.multiCountry.tiers[tierKey].label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-lg">
                <button
                  type="button"
                  data-testid="brochure-room-shared"
                  aria-pressed={roomPreference === 'shared'}
                  onClick={() => setRoomPreference('shared')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    roomPreference === 'shared'
                      ? 'bg-[#0A1931] text-white'
                      : 'text-slate-600 hover:text-[#0A1931]'
                  }`}
                >
                  {t.modal.shared}
                </button>
                <button
                  type="button"
                  data-testid="brochure-room-private"
                  aria-pressed={roomPreference === 'private'}
                  onClick={() => setRoomPreference('private')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    roomPreference === 'private'
                      ? 'bg-[#0A1931] text-white'
                      : 'text-slate-600 hover:text-[#0A1931]'
                  }`}
                >
                  {t.modal.private}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Scrollable A4 Sheet Preview */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 bg-slate-100/80 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            {/* Document Navy Header */}
            <div className="bg-[#0A1931] text-white px-6 py-6 border-b-4 border-[#D4AF37]">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#D4AF37]">
                CRADLE AND TRAILS TOURS · {brochure.eyebrow}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold mt-1.5">
                {brochure.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 mt-1.5">
                {[
                  brochure.regionLabel,
                  brochure.durationLabel,
                  brochure.dateWindowLabel,
                  brochure.pricing.tierLabel,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              <p className="text-[11px] text-slate-300 mt-2 font-mono tabular-nums">
                {copy.preparedLabel}: {brochure.generatedDateIso} ·{' '}
                {copy.currencyLabel}: {brochure.pricing.currency}
              </p>
            </div>

            <div className="p-6 space-y-6">
              {/* Overview */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#8A6608] mb-2">
                  {copy.overviewHeading}
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {brochure.summary}
                </p>
              </div>

              {/* Pricing Breakdown Card */}
              <div className="p-5 bg-[#FAF8F5] border border-slate-200 rounded-xl space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-slate-200">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#0A1931]">
                    {copy.pricingHeading}
                  </h4>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    {brochure.pricing.travelers} {copy.travelersUnit} ·{' '}
                    {brochure.pricing.roomPreference === 'private'
                      ? copy.privateRoomLabel
                      : copy.sharedRoomLabel}
                  </span>
                </div>

                <dl className="space-y-2 text-xs sm:text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-slate-600">
                      {copy.baseRateRow} ({brochure.pricing.travelers}{' '}
                      {copy.travelersUnit} ×{' '}
                      {formatCurrency(
                        brochure.pricing.basePerGuestUsd,
                        currency
                      )}
                      )
                    </dt>
                    <dd className="font-mono font-semibold text-[#0A1931] tabular-nums shrink-0">
                      {formatCurrency(brochure.pricing.baseSubtotalUsd, currency)}
                    </dd>
                  </div>

                  {brochure.pricing.privateUpgradePerGuestUsd > 0 && (
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-slate-600">
                        {brochure.pricing.roomPreference === 'private'
                          ? `${copy.privateRoomRow} (${brochure.pricing.travelers} × ${formatCurrency(
                              brochure.pricing.privateUpgradePerGuestUsd,
                              currency
                            )})`
                          : `${copy.sharedRoomRow} (${copy.optionalUpgradeNote}: +${formatCurrency(
                              brochure.pricing.privateUpgradePerGuestUsd,
                              currency
                            )}/${copy.guestUnit})`}
                      </dt>
                      <dd className="font-mono font-semibold text-[#0A1931] tabular-nums shrink-0">
                        {formatCurrency(
                          brochure.pricing.privateUpgradeTotalUsd,
                          currency
                        )}
                      </dd>
                    </div>
                  )}

                  {brochure.pricing.promoApplied && (
                    <div className="flex items-baseline justify-between gap-4 text-[#15803D]">
                      <dt>
                        {copy.promoRow} ({brochure.pricing.promoCode} -10%)
                      </dt>
                      <dd className="font-mono font-semibold tabular-nums shrink-0">
                        -
                        {formatCurrency(
                          brochure.pricing.promoDiscountUsd,
                          currency
                        )}
                      </dd>
                    </div>
                  )}

                  {brochure.pricing.addOns.map((addOn) => (
                    <div
                      key={addOn.id}
                      className="flex items-baseline justify-between gap-4"
                    >
                      <dt className="text-slate-600">
                        {copy.addOnPrefix}: {addOn.activity} ({addOn.location},{' '}
                        {addOn.perGuestLabel}/{copy.guestUnit})
                      </dt>
                      <dd className="font-mono font-semibold text-[#0A1931] tabular-nums shrink-0">
                        +{formatCurrency(addOn.midpointTotalUsd, currency)}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="pt-3 border-t border-slate-200 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-sm font-semibold text-[#0A1931]">
                      {copy.estimatedTotalRow}
                    </span>
                    <span
                      data-testid="brochure-estimated-total"
                      className="font-mono text-lg font-semibold text-[#0A1931] tabular-nums"
                    >
                      {formatCurrency(
                        brochure.pricing.estimatedTotalUsd,
                        currency
                      )}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 text-xs sm:text-sm font-semibold text-[#8A6608]">
                    <span>{copy.deposit30Row}</span>
                    <span
                      data-testid="brochure-deposit-amount"
                      className="font-mono tabular-nums"
                    >
                      {formatCurrency(brochure.pricing.depositUsd, currency)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 text-xs text-slate-600">
                    <span>{copy.balanceDueRow}</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(brochure.pricing.balanceUsd, currency)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Day-by-Day Itinerary */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#8A6608] mb-3">
                  {copy.itineraryHeading}
                </h4>
                <div className="space-y-2.5">
                  {brochure.itinerary.map((step) => (
                    <div
                      key={`${step.day}-${step.title}`}
                      className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                        <span className="text-sm font-semibold text-[#0A1931]">
                          {copy.dayPrefix} {step.day}: {step.title}
                        </span>
                        <span className="text-xs font-medium text-[#8A6608]">
                          {step.location}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {step.details}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Inclusions & Exclusions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-200">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#15803D] mb-2.5">
                    {copy.inclusionsHeading}
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                    {brochure.inclusions.map((inc) => (
                      <li key={inc} className="flex items-start gap-2">
                        <Check
                          className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span className="leading-relaxed">{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#0A1931] mb-2.5">
                    {copy.exclusionsHeading}
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600">
                    {brochure.exclusions.map((exc) => (
                      <li key={exc} className="flex items-start gap-2">
                        <Minus
                          className="w-4 h-4 text-[#8A6608] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span className="leading-relaxed">{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Optional Border & Visa Advisory */}
              {(brochure.logisticsNote || brochure.visaNote) && (
                <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl flex items-start gap-3">
                  <ShieldCheck
                    className="w-4 h-4 text-amber-800 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="text-xs text-amber-950 space-y-1">
                    <p className="font-semibold uppercase tracking-wide">
                      {copy.logisticsHeading}
                    </p>
                    <p className="leading-relaxed">
                      {[brochure.logisticsNote, brochure.visaNote]
                        .filter(Boolean)
                        .join(' ')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="px-5 sm:px-6 py-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-slate-500">{copy.renderedHint}</p>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-testid="brochure-book-btn"
              onClick={handleBookNow}
              className="px-4 py-2.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0A1931] bg-white border border-slate-300 hover:border-[#0A1931] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />
              <span>{copy.bookThisBtn}</span>
            </button>

            <button
              type="button"
              data-testid="brochure-download-pdf-btn"
              onClick={handleDownloadPdf}
              className="px-5 py-2.5 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0A1931] bg-[#D4AF37] hover:bg-[#C39C28] rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-xs"
            >
              {downloaded ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.downloadedBadge}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.downloadPdfBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
