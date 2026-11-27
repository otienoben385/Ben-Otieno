import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  FileText,
  MessageCircle,
  Minus,
  Plus,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import type { TourPackage } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  applyPromoDiscount,
  buildWhatsAppPaymentUrl,
  calculateSafariEstimate,
  formatCurrency,
  generateBookingRef,
  type CurrencyCode,
  type PaymentMethod,
  type PaymentPlan,
  type RoomPreference,
} from '../utils/travelLogic';
import {
  normalizeReferralCode,
  type BookingHistoryEntry,
} from '../utils/loyalty';
import type { BrochureTarget } from '../utils/packageBrochure';
import {
  calculateDetailedSafariPricing,
  getPricingLabels,
  type ResidencyTier,
  type SafariSeasonId,
} from '../utils/safariPricing';
import { EditorialImage } from './EditorialImage';
import type { LegalPolicyTab } from './LegalPolicyModal';

interface PackageCheckoutModalProps {
  pkg: TourPackage | null;
  currency: CurrencyCode;
  promoCode?: string;
  referralCode?: string;
  onReferralCodeChange?: (code: string) => void;
  initialTravelers?: number;
  initialChildren?: number;
  initialResidencyTier?: ResidencyTier;
  initialSeasonOverride?: SafariSeasonId | 'auto';
  travelDate?: string;
  onClose: () => void;
  onPrefillBookingForm: (params: {
    packageId: string;
    travelers: number;
    roomPreference: RoomPreference;
  }) => void;
  onOpenBrochure?: (params: {
    target: BrochureTarget;
    travelers: number;
    roomPreference: RoomPreference;
  }) => void;
  onOpenPolicy?: (tab: LegalPolicyTab) => void;
  onRecordBooking?: (entry: BookingHistoryEntry) => void;
}

export function PackageCheckoutModal({
  pkg,
  currency,
  promoCode = '',
  referralCode = '',
  onReferralCodeChange,
  initialTravelers = 2,
  initialChildren = 0,
  initialResidencyTier = 'non-resident',
  initialSeasonOverride = 'auto',
  travelDate = '2026-12-20',
  onClose,
  onPrefillBookingForm,
  onOpenBrochure,
  onOpenPolicy,
  onRecordBooking,
}: PackageCheckoutModalProps) {
  const { language, t } = useI18n();
  const copy = t.modal;
  const pricingCopy = getPricingLabels(language);

  const [travelers, setTravelers] = useState<number>(initialTravelers);
  const [childrenCount, setChildrenCount] = useState<number>(initialChildren);
  const [residencyTier, setResidencyTier] =
    useState<ResidencyTier>(initialResidencyTier);
  const [seasonOverride, setSeasonOverride] =
    useState<SafariSeasonId | 'auto'>(initialSeasonOverride);
  const [roomPreference, setRoomPreference] = useState<RoomPreference>('shared');
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan>('deposit');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mpesa');
  const [guestName, setGuestName] = useState<string>('');
  const [guestPhone, setGuestPhone] = useState<string>('');
  const [activeDay, setActiveDay] = useState<number>(1);
  const [paymentReference, setPaymentReference] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string>('');

  useEffect(() => {
    if (pkg) {
      const clampedTotal = Math.max(1, Math.min(20, initialTravelers));
      const clampedKids = Math.max(0, Math.min(clampedTotal - 1, initialChildren));
      setTravelers(Math.max(1, clampedTotal - clampedKids));
      setChildrenCount(clampedKids);
      setResidencyTier(initialResidencyTier);
      setSeasonOverride(initialSeasonOverride);
      setRoomPreference('shared');
      setPaymentPlan('deposit');
      setPaymentMethod('mpesa');
      setActiveDay(1);
      setPaymentReference(null);
      setNameError('');
    }
  }, [pkg, initialTravelers, initialChildren, initialResidencyTier, initialSeasonOverride]);

  useEffect(() => {
    if (!pkg) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [pkg, onClose]);

  if (!pkg) return null;

  const localizedPkg = t.packages.items[pkg.id];
  const pkgTitle = localizedPkg?.title ?? pkg.title;
  const pkgRegion = localizedPkg?.regionLabel ?? pkg.regionLabel;
  const pkgDuration = localizedPkg?.durationLabel ?? pkg.durationLabel;
  const pkgWindow = localizedPkg?.dateWindowLabel ?? pkg.dateWindowLabel;
  const pkgSummary = localizedPkg?.summary ?? pkg.summary;
  const pkgIncluded = localizedPkg?.included ?? pkg.included;

  const detailedPricing = calculateDetailedSafariPricing({
    priceUsd: pkg.priceUsd,
    privateUpgradePerGuestUsd: pkg.privateUpgradePerGuestUsd,
    adults: travelers,
    children: childrenCount,
    residencyTier,
    travelDate,
    seasonOverride,
    roomPreference,
  });

  const promo = applyPromoDiscount(detailedPricing.totalUsd, promoCode);
  const effectiveTotalUsd = promo.finalUsd;
  const effectiveDepositUsd = Math.round(effectiveTotalUsd * 0.3);
  const amountDueNow =
    paymentPlan === 'deposit' ? effectiveDepositUsd : effectiveTotalUsd;
  const totalPartyCount = detailedPricing.totalTravelers;

  const handleConfirmPaymentRequest = () => {
    if (guestName.trim().length < 2) {
      setNameError(copy.nameError);
      return;
    }
    setNameError('');
    const nextRef = generateBookingRef(pkg.id, guestName, 2026 + totalPartyCount * 47);
    const cleanRef = normalizeReferralCode(referralCode);
    setPaymentReference(nextRef);
    onRecordBooking?.({
      referenceId: nextRef,
      packageId: pkg.id,
      packageTitle: pkgTitle,
      travelDate,
      travelers: totalPartyCount,
      totalUsd: effectiveTotalUsd,
      createdAtIso: new Date().toISOString(),
      source: 'checkout_modal',
      ...(cleanRef ? { referredByCode: cleanRef } : {}),
    });
  };

  const whatsappPaymentHref = paymentReference
    ? buildWhatsAppPaymentUrl({
        guestName,
        phone: guestPhone,
        packageLabel: `${pkgTitle} (${formatCurrency(pkg.priceUsd, currency)}/guest${promo.isApplied ? ', CRADLE10 -10%' : ''})`,
        amountUsd: amountDueNow,
        method: paymentMethod,
        plan: paymentPlan,
        referenceId: paymentReference,
        currency,
      })
    : '#';

  const methodTitle =
    paymentMethod === 'mpesa'
      ? 'M-Pesa'
      : paymentMethod === 'card'
        ? 'Card / Bank'
        : 'PayPal';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0A1931]/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-xl"
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-white border-b border-slate-200">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">
              {pkgRegion} · {pkgDuration}
              {pkgWindow ? ` · ${pkgWindow}` : ''}
            </p>
            <h2
              id="checkout-modal-title"
              className="font-display text-xl sm:text-2xl font-semibold text-[#0A1931] truncate"
            >
              {pkgTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeAria}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-[#0A1931] hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Visual, Inclusions & Day-by-Day Sample */}
          <div className="lg:col-span-6 space-y-6">
            <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
              <EditorialImage
                src={pkg.image}
                alt={pkg.imageAlt}
                titleFallback={pkgTitle}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#0A1931] mb-2">
                {copy.overviewTitle}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                {pkgSummary}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {pkgIncluded.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                  >
                    <Check
                      className="w-4 h-4 text-[#0A1931] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-[#0A1931] mb-3">
                {copy.itineraryTitle}
              </h3>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {pkg.itinerary.map((stop, idx) => {
                  const isOpen = activeDay === stop.day;
                  const localizedStop = localizedPkg?.itinerary[idx];
                  const stopTitle = localizedStop?.title ?? stop.title;
                  const stopDetails = localizedStop?.details ?? stop.details;
                  return (
                    <div key={stop.day} className="bg-white">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setActiveDay(stop.day)}
                        className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-baseline gap-2.5 min-w-0">
                          <span className="font-mono text-xs font-semibold text-[#8A6608] tabular-nums shrink-0">
                            {copy.dayPrefix}
                            {stop.day}
                          </span>
                          <span className="text-sm font-medium text-[#0A1931] truncate">
                            {stopTitle}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                            isOpen ? 'rotate-180 text-[#0A1931]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50/70">
                          {stopDetails}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: 30% Deposit & Secure Payment Checkout */}
          <div className="lg:col-span-6">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
              {paymentReference ? (
                <div
                  data-testid="modal-payment-ready"
                  className="space-y-5"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-6 h-6 text-[#0A1931] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#8A6608]">
                        {copy.readyEyebrow(paymentReference)}
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#0A1931] mt-1">
                        {copy.readyHeading(
                          formatCurrency(amountDueNow, currency),
                          methodTitle
                        )}
                      </h3>
                    </div>
                  </div>

                  <div className="p-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 space-y-2">
                    {paymentMethod === 'mpesa' && (
                      <>
                        <p className="font-semibold text-[#0A1931]">
                          {copy.mpesaTitle}
                        </p>
                        <p className="text-xs leading-relaxed text-slate-600">
                          {copy.mpesaBody(formatCurrency(amountDueNow, currency))}
                        </p>
                      </>
                    )}
                    {paymentMethod === 'card' && (
                      <>
                        <p className="font-semibold text-[#0A1931]">
                          {copy.cardTitle}
                        </p>
                        <p className="text-xs leading-relaxed text-slate-600">
                          {copy.cardBody(paymentReference)}
                        </p>
                      </>
                    )}
                    {paymentMethod === 'paypal' && (
                      <>
                        <p className="font-semibold text-[#0A1931]">
                          {copy.paypalTitle}
                        </p>
                        <p className="text-xs leading-relaxed text-slate-600">
                          {copy.paypalBody(formatCurrency(amountDueNow, currency))}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <a
                      href={whatsappPaymentHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>{copy.confirmOnWhatsApp}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setPaymentReference(null)}
                      className="w-full py-2.5 px-4 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                    >
                      {copy.editMethodBtn}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#0A1931]">
                      {copy.bookPayTitle}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {copy.bookPaySubtitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="block text-xs font-medium text-slate-700 mb-1.5">
                        {pricingCopy.adultsLabel}
                      </span>
                      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
                        <button
                          type="button"
                          aria-label="-"
                          disabled={travelers <= 1}
                          onClick={() => setTravelers((cnt) => Math.max(1, cnt - 1))}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span
                          data-testid="modal-traveler-count"
                          className="font-mono text-sm font-semibold text-[#0A1931] tabular-nums"
                        >
                          {travelers}
                        </span>
                        <button
                          type="button"
                          aria-label="+"
                          disabled={travelers >= 20}
                          onClick={() => setTravelers((cnt) => Math.min(20, cnt + 1))}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-slate-700 mb-1.5">
                        {pricingCopy.childrenLabel}
                      </span>
                      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
                        <button
                          type="button"
                          data-testid="modal-children-minus"
                          aria-label="Decrease children"
                          disabled={childrenCount <= 0}
                          onClick={() => setChildrenCount((cnt) => Math.max(0, cnt - 1))}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span
                          data-testid="modal-children-count"
                          className="font-mono text-sm font-semibold text-[#0A1931] tabular-nums"
                        >
                          {childrenCount}
                        </span>
                        <button
                          type="button"
                          data-testid="modal-children-plus"
                          aria-label="Increase children"
                          disabled={childrenCount >= 10}
                          onClick={() => setChildrenCount((cnt) => Math.min(10, cnt + 1))}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Residency & Travel Season */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="modal-residency-select"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        {pricingCopy.residencyLabel}
                      </label>
                      <select
                        id="modal-residency-select"
                        data-testid="modal-residency-select"
                        value={residencyTier}
                        onChange={(e) => setResidencyTier(e.target.value as ResidencyTier)}
                        className="w-full h-10 px-2.5 text-xs bg-white border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
                      >
                        {(['non-resident', 'ea-resident', 'kenyan-citizen'] as const).map(
                          (tier) => (
                            <option key={tier} value={tier}>
                              {pricingCopy.residencyOptions[tier].label}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="modal-season-select"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        {pricingCopy.seasonLabel}
                      </label>
                      <select
                        id="modal-season-select"
                        data-testid="modal-season-select"
                        value={seasonOverride}
                        onChange={(e) =>
                          setSeasonOverride(e.target.value as SafariSeasonId | 'auto')
                        }
                        className="w-full h-10 px-2.5 text-xs bg-white border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
                      >
                        <option value="auto">
                          {pricingCopy.seasonOptions[detailedPricing.seasonId].badge}
                        </option>
                        {(['peak', 'shoulder', 'green'] as const).map((season) => (
                          <option key={season} value={season}>
                            {pricingCopy.seasonOptions[season].label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Rooming Preference */}
                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                      {copy.roomingPreference}
                    </span>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-lg h-10">
                      <button
                        type="button"
                        aria-pressed={roomPreference === 'shared'}
                        onClick={() => setRoomPreference('shared')}
                        className={`text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          roomPreference === 'shared'
                            ? 'bg-white text-[#0A1931] shadow-xs'
                            : 'text-slate-600 hover:text-[#0A1931]'
                        }`}
                      >
                        {copy.shared}
                      </button>
                      <button
                        type="button"
                        aria-pressed={roomPreference === 'private'}
                        onClick={() => setRoomPreference('private')}
                        className={`text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          roomPreference === 'private'
                            ? 'bg-white text-[#0A1931] shadow-xs'
                            : 'text-slate-600 hover:text-[#0A1931]'
                        }`}
                      >
                        {copy.private}
                      </button>
                    </div>
                  </div>

                  {/* Deposit vs Full Payment */}
                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                      {copy.paymentSchedule}
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        aria-pressed={paymentPlan === 'deposit'}
                        onClick={() => setPaymentPlan('deposit')}
                        className={`p-3 text-left rounded-lg border transition-colors cursor-pointer ${
                          paymentPlan === 'deposit'
                            ? 'bg-white border-[#0A1931]'
                            : 'bg-slate-100 border-slate-200 hover:bg-white'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#0A1931]">
                          {copy.deposit30}
                        </div>
                        <div className="font-mono text-sm font-semibold text-[#8A6608] tabular-nums mt-0.5">
                          {formatCurrency(effectiveDepositUsd, currency)}
                        </div>
                      </button>

                      <button
                        type="button"
                        aria-pressed={paymentPlan === 'full'}
                        onClick={() => setPaymentPlan('full')}
                        className={`p-3 text-left rounded-lg border transition-colors cursor-pointer ${
                          paymentPlan === 'full'
                            ? 'bg-white border-[#0A1931]'
                            : 'bg-slate-100 border-slate-200 hover:bg-white'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#0A1931]">
                          {copy.fullPayment}
                        </div>
                        <div className="font-mono text-sm font-semibold text-[#0A1931] tabular-nums mt-0.5">
                          {formatCurrency(effectiveTotalUsd, currency)}
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Payment Method Selection */}
                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                      {copy.selectMethod}
                    </span>
                    <div className="space-y-2">
                      <button
                        type="button"
                        aria-pressed={paymentMethod === 'mpesa'}
                        onClick={() => setPaymentMethod('mpesa')}
                        className={`w-full p-3 rounded-lg border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                          paymentMethod === 'mpesa'
                            ? 'bg-white border-[#0A1931]'
                            : 'bg-white/60 border-slate-200 hover:bg-white'
                        }`}
                      >
                        <Smartphone
                          className="w-4 h-4 text-[#15803D] shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-[#0A1931]">
                            {copy.mpesaOptionTitle}
                          </div>
                          <div className="text-xs text-slate-500">
                            {copy.mpesaOptionDesc}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        aria-pressed={paymentMethod === 'card'}
                        onClick={() => setPaymentMethod('card')}
                        className={`w-full p-3 rounded-lg border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                          paymentMethod === 'card'
                            ? 'bg-white border-[#0A1931]'
                            : 'bg-white/60 border-slate-200 hover:bg-white'
                        }`}
                      >
                        <CreditCard
                          className="w-4 h-4 text-[#0A1931] shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-[#0A1931]">
                            {copy.cardOptionTitle}
                          </div>
                          <div className="text-xs text-slate-500">
                            {copy.cardOptionDesc}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        aria-pressed={paymentMethod === 'paypal'}
                        onClick={() => setPaymentMethod('paypal')}
                        className={`w-full p-3 rounded-lg border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                          paymentMethod === 'paypal'
                            ? 'bg-white border-[#0A1931]'
                            : 'bg-white/60 border-slate-200 hover:bg-white'
                        }`}
                      >
                        <Wallet
                          className="w-4 h-4 text-[#0A1931] shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-[#0A1931]">
                            {copy.paypalOptionTitle}
                          </div>
                          <div className="text-xs text-slate-500">
                            {copy.paypalOptionDesc}
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Guest details for payment reference */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="modal-guest-name"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        {copy.yourNameLabel}
                      </label>
                      <input
                        id="modal-guest-name"
                        type="text"
                        value={guestName}
                        onChange={(e) => {
                          setGuestName(e.target.value);
                          if (nameError) setNameError('');
                        }}
                        placeholder={t.booking.fullNamePlaceholder}
                        className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="modal-guest-phone"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        {copy.phoneMpesaLabel}
                      </label>
                      <input
                        id="modal-guest-phone"
                        type="tel"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="0799558380"
                        className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931]"
                      />
                    </div>
                  </div>

                  {/* Optional Traveler Referral Code */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label
                        htmlFor="modal-referral-input"
                        className="block text-xs font-medium text-slate-700"
                      >
                        {t.loyalty.referral.bookingInputLabel}
                      </label>
                      {normalizeReferralCode(referralCode) && (
                        <span className="text-[11px] font-semibold text-[#15803D]">
                          {t.loyalty.referral.appliedBadge}
                        </span>
                      )}
                    </div>
                    <input
                      id="modal-referral-input"
                      data-testid="checkout-referral-input"
                      type="text"
                      value={referralCode}
                      onChange={(e) => onReferralCodeChange?.(e.target.value)}
                      placeholder={t.loyalty.referral.bookingInputPlaceholder}
                      className="w-full h-9 px-3 text-xs font-mono uppercase bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931]"
                    />
                  </div>

                  {nameError && (
                    <p role="alert" className="text-xs text-rose-700">
                      {nameError}
                    </p>
                  )}

                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">
                      {copy.amountDueNow} ({paymentPlan === 'deposit' ? '30%' : '100%'}
                      {promo.isApplied ? ' · CRADLE10 -10%' : ''})
                    </span>
                    <span
                      data-testid="modal-amount-due"
                      className="font-mono text-lg font-semibold text-[#0A1931] tabular-nums"
                    >
                      {formatCurrency(amountDueNow, currency)}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={handleConfirmPaymentRequest}
                      className="w-full py-3 px-4 text-sm font-semibold text-[#0A1931] bg-[#D4AF37] hover:bg-[#C39C28] rounded-lg transition-colors cursor-pointer"
                    >
                      {copy.proceedToPay(formatCurrency(amountDueNow, currency))}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onPrefillBookingForm({
                          packageId: pkg.id,
                          travelers: totalPartyCount,
                          roomPreference,
                        })
                      }
                      className="w-full py-2.5 px-4 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                    >
                      {copy.prefillFormBtn}
                    </button>

                    {onOpenBrochure && (
                      <button
                        type="button"
                        data-testid="modal-pdf-brochure-btn"
                        onClick={() => {
                          onClose();
                          onOpenBrochure({
                            target: { kind: 'standard', pkgId: pkg.id },
                            travelers: totalPartyCount,
                            roomPreference,
                          });
                        }}
                        className="w-full py-2.5 px-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0A1931] bg-white border border-slate-200 hover:border-[#D4AF37] hover:bg-[#FAF8F5] rounded-lg transition-colors cursor-pointer"
                      >
                        <FileText
                          className="w-3.5 h-3.5 text-[#8A6608]"
                          aria-hidden="true"
                        />
                        <span>{t.brochure.buttonLabel}</span>
                      </button>
                    )}

                    {onOpenPolicy && (
                      <p className="text-[11px] text-center text-slate-500 pt-1">
                        Protected by{' '}
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenPolicy('terms');
                          }}
                          className="underline hover:text-[#0A1931] cursor-pointer"
                        >
                          Terms &amp; Conditions
                        </button>{' '}
                        &amp;{' '}
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenPolicy('cancellation');
                          }}
                          className="underline hover:text-[#0A1931] cursor-pointer"
                        >
                          Cancellation Policy
                        </button>
                        .
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
