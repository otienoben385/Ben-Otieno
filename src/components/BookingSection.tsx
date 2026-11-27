import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Copy,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  FOUNDER_IMAGE,
  WHATSAPP_NUMBER,
  type TourPackage,
} from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  applyPromoDiscount,
  buildAutoBookingPayload,
  buildWhatsAppBookingUrl,
  calculateSafariEstimate,
  formatCurrency,
  formatWhatsAppMessage,
  generateBookingRef,
  submitAutoBooking,
  validateBooking,
  type BookingFormData,
  type BookingValidationErrors,
  type CurrencyCode,
  type RoomPreference,
} from '../utils/travelLogic';
import {
  computeBookingStepperState,
  evaluateDetailsCompletion,
  type BookingStepId,
} from '../utils/bookingStepper';
import {
  normalizeReferralCode,
  type BookingHistoryEntry,
} from '../utils/loyalty';
import type { BrochureTarget } from '../utils/packageBrochure';
import { calculateOptionalAddOnsEstimate } from '../utils/optionalAddOns';
import {
  calculateDetailedSafariPricing,
  getPricingLabels,
  type ResidencyTier,
  type SafariSeasonId,
} from '../utils/safariPricing';
import { BookingStepper } from './BookingStepper';
import type { LegalPolicyTab } from './LegalPolicyModal';

const BOOKING_WEBHOOK_URL =
  (import.meta.env.VITE_BOOKING_WEBHOOK_URL as string | undefined) || '';

interface SubmittedBookingRecord extends BookingFormData {
  referenceId: string;
  syncedToSheet: boolean;
  packageLabel: string;
  totalUsd: number;
  depositUsd: number;
  whatsappUrl: string;
  whatsappMessage: string;
}

interface BookingSectionProps {
  packages: TourPackage[];
  savedPackageIds: string[];
  selectedAddOnIds?: string[];
  currency: CurrencyCode;
  promoCode: string;
  referralCode?: string;
  onReferralCodeChange?: (code: string) => void;
  onApplyPromoCode: (code: string) => void;
  formData: BookingFormData;
  residencyTier: ResidencyTier;
  childrenCount: number;
  seasonOverride: SafariSeasonId | 'auto';
  onChangeResidencyTier: (tier: ResidencyTier) => void;
  onChangeChildrenCount: (count: number) => void;
  onChangeSeasonOverride: (season: SafariSeasonId | 'auto') => void;
  onUpdateForm: (patch: Partial<BookingFormData>) => void;
  onOpenPayModal: (pkg: TourPackage, travelers: number) => void;
  onOpenBrochure?: (params: {
    target: BrochureTarget;
    travelers: number;
    roomPreference: RoomPreference;
  }) => void;
  onOpenPolicy?: (tab: LegalPolicyTab) => void;
  onRecordBooking?: (entry: BookingHistoryEntry) => void;
  onClearAddOns?: () => void;
}

export function BookingSection({
  packages,
  savedPackageIds,
  selectedAddOnIds = [],
  currency,
  promoCode,
  referralCode = '',
  onReferralCodeChange,
  onApplyPromoCode,
  formData,
  residencyTier,
  childrenCount,
  seasonOverride,
  onChangeResidencyTier,
  onChangeChildrenCount,
  onChangeSeasonOverride,
  onUpdateForm,
  onOpenPayModal,
  onOpenBrochure,
  onOpenPolicy,
  onRecordBooking,
  onClearAddOns,
}: BookingSectionProps) {
  const { language, t } = useI18n();
  const copy = t.booking;
  const pricingCopy = getPricingLabels(language);

  const [errors, setErrors] = useState<BookingValidationErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submittedRecord, setSubmittedRecord] =
    useState<SubmittedBookingRecord | null>(null);
  const [bookingCount, setBookingCount] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [newsEmail, setNewsEmail] = useState<string>('');
  const [newsError, setNewsError] = useState<string>('');
  const [newsSubscribedEmail, setNewsSubscribedEmail] = useState<string>('');
  const [preferencesReviewed, setPreferencesReviewed] = useState<boolean>(false);
  const [focusedStep, setFocusedStep] = useState<BookingStepId | null>(null);

  const detailsGroupRef = useRef<HTMLDivElement>(null);
  const preferencesGroupRef = useRef<HTMLDivElement>(null);
  const paymentGroupRef = useRef<HTMLDivElement>(null);

  const selectedPackage =
    packages.find((p) => p.id === formData.packageId) ?? packages[0];
  const savedPackages = packages.filter((p) => savedPackageIds.includes(p.id));

  const stepperState = useMemo(
    () =>
      computeBookingStepperState({
        formData,
        preferencesReviewed,
        isSubmitted: Boolean(submittedRecord),
        focusedStep,
        errors,
      }),
    [errors, focusedStep, formData, preferencesReviewed, submittedRecord]
  );

  const handleSelectStep = (stepId: BookingStepId) => {
    setFocusedStep(stepId);
    if (stepId === 'payment') {
      setPreferencesReviewed(true);
    }

    if (submittedRecord && stepId !== 'payment') {
      setSubmittedRecord(null);
    }

    const targetRef =
      stepId === 'details'
        ? detailsGroupRef
        : stepId === 'preferences'
          ? preferencesGroupRef
          : paymentGroupRef;

    window.requestAnimationFrame(() => {
      targetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const focusTargetId =
        stepId === 'details'
          ? errors.phone
            ? 'booking-phone'
            : errors.email
              ? 'booking-email'
              : 'booking-name'
          : stepId === 'preferences'
            ? errors.travelDate
              ? 'booking-date'
              : 'booking-package'
            : 'booking-submit-btn';
      document.getElementById(focusTargetId)?.focus({ preventScroll: true });
    });
  };

  const safeTotalTravelers = Math.max(
    1,
    Number.isFinite(formData.travelers) ? formData.travelers : 1
  );
  const safeChildrenCount = Math.max(
    0,
    Math.min(Math.max(0, safeTotalTravelers - 1), childrenCount)
  );
  const adultsCount = Math.max(1, safeTotalTravelers - safeChildrenCount);

  const detailedEstimate = selectedPackage
    ? calculateDetailedSafariPricing({
        priceUsd: selectedPackage.priceUsd,
        privateUpgradePerGuestUsd: selectedPackage.privateUpgradePerGuestUsd,
        adults: adultsCount,
        children: safeChildrenCount,
        residencyTier,
        travelDate: formData.travelDate,
        seasonOverride,
        roomPreference: formData.roomPreference,
      })
    : null;

  const liveEstimate = detailedEstimate
    ? {
        perGuestUsd: detailedEstimate.effectiveAdultUnitUsd,
        subtotalUsd:
          detailedEstimate.adultSubtotalUsd + detailedEstimate.childSubtotalUsd,
        upgradeUsd: detailedEstimate.roomUpgradeUsd,
        totalUsd: detailedEstimate.totalUsd,
        depositUsd: detailedEstimate.depositUsd,
      }
    : selectedPackage
      ? calculateSafariEstimate({
          priceUsd: selectedPackage.priceUsd,
          privateUpgradePerGuestUsd: selectedPackage.privateUpgradePerGuestUsd,
          travelers: safeTotalTravelers,
          roomPreference: formData.roomPreference,
        })
      : null;

  const addOnsEstimate = useMemo(
    () =>
      calculateOptionalAddOnsEstimate(
        selectedAddOnIds,
        safeTotalTravelers
      ),
    [safeTotalTravelers, selectedAddOnIds]
  );

  const promoResult = liveEstimate
    ? applyPromoDiscount(liveEstimate.totalUsd, promoCode)
    : null;
  const effectiveTotalUsd =
    (promoResult ? promoResult.finalUsd : 0) + addOnsEstimate.midpointTotalUsd;
  const effectiveDepositUsd = Math.round(effectiveTotalUsd * 0.3);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateBooking(formData, language);
    if (!validation.isValid) {
      setErrors(validation.errors);
      setFocusedStep(null);
      return;
    }

    setErrors({});
    setPreferencesReviewed(true);
    setFocusedStep('payment');
    setSubmitting(true);

    const localizedPkgTitle = selectedPackage
      ? (t.packages.items[selectedPackage.id]?.title ?? selectedPackage.title)
      : copy.customSafariLabel;
    const addOnTitles = addOnsEstimate.selectedItems.map(
      (item) => t.packages.addOns.items[item.id]?.activity ?? item.activity
    );
    const addOnSummaryNote =
      addOnTitles.length > 0 ? ` + Add-ons: ${addOnTitles.join(', ')}` : '';
    const packageLabel = selectedPackage
      ? `${localizedPkgTitle} (${formatCurrency(selectedPackage.priceUsd, currency)}${promoResult?.isApplied ? ', Promo CRADLE10 -10%' : ''}${addOnSummaryNote})`
      : copy.customSafariLabel;

    const nextCount = bookingCount + 1;
    setBookingCount(nextCount);
    setCopied(false);

    const fallbackRef = generateBookingRef(
      formData.packageId,
      formData.fullName,
      3040 + nextCount * 119
    );

    const cleanReferralCode = normalizeReferralCode(referralCode);
    const noteParts = [formData.message.trim()];
    if (detailedEstimate) {
      noteParts.push(
        `Rates: ${pricingCopy.residencyOptions[detailedEstimate.residencyTier].label}, ${detailedEstimate.adults} Adult(s), ${detailedEstimate.children} Child(ren), ${pricingCopy.seasonOptions[detailedEstimate.seasonId].badge}`
      );
    }
    if (addOnTitles.length > 0) {
      noteParts.push(`Optional Add-Ons: ${addOnTitles.join(', ')}`);
    }
    if (cleanReferralCode) {
      noteParts.push(`Referral Code: ${cleanReferralCode}`);
    }
    const effectiveFormData: BookingFormData =
      noteParts.filter(Boolean).length > 0
        ? {
            ...formData,
            message: noteParts.filter(Boolean).join(' | '),
          }
        : formData;

    const payload = buildAutoBookingPayload(effectiveFormData, selectedPackage);
    const autoBookingResult = await submitAutoBooking({
      webhookUrl: BOOKING_WEBHOOK_URL,
      payload,
      fallbackBookingId: fallbackRef,
      fallbackTotalUsd: effectiveTotalUsd,
      fallbackDepositUsd: effectiveDepositUsd,
    });

    setSubmitting(false);
    setSubmittedRecord({
      ...effectiveFormData,
      referenceId: autoBookingResult.bookingId,
      syncedToSheet: autoBookingResult.syncedToSheet,
      packageLabel,
      totalUsd: effectiveTotalUsd,
      depositUsd: effectiveDepositUsd,
      whatsappUrl: buildWhatsAppBookingUrl(effectiveFormData, packageLabel),
      whatsappMessage: formatWhatsAppMessage(effectiveFormData, packageLabel),
    });

    onRecordBooking?.({
      referenceId: autoBookingResult.bookingId,
      packageId: selectedPackage?.id ?? formData.packageId,
      packageTitle: localizedPkgTitle,
      travelDate: formData.travelDate,
      travelers: Math.max(1, formData.travelers),
      totalUsd: effectiveTotalUsd,
      createdAtIso: new Date().toISOString(),
      source: 'booking_form',
      ...(cleanReferralCode ? { referredByCode: cleanReferralCode } : {}),
    });
  };

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newsEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setNewsError(copy.promoInvalidEmail);
      return;
    }
    setNewsError('');
    setNewsSubscribedEmail(trimmed);
    onApplyPromoCode('CRADLE10');
  };

  const handleCopyMessage = async () => {
    if (!submittedRecord) return;
    try {
      await navigator.clipboard.writeText(submittedRecord.whatsappMessage);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="book"
      className="scroll-mt-20 py-16 lg:py-20 bg-white border-t border-slate-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <BookingStepper state={stepperState} onSelectStep={handleSelectStep} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Direct Contacts, Shortlist, Terms & Privacy */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
                {copy.eyebrow}
              </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0A1931] text-balance mb-4">
              {copy.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="pt-6 border-t border-slate-200 space-y-3 text-sm text-slate-700">
            <div className="flex items-center gap-3">
              <img
                src={FOUNDER_IMAGE}
                alt="Cradle and Trails Tours safari team in Mombasa, Kenya"
                className="w-11 h-11 rounded-full object-cover object-top border-2 border-[#D4AF37] bg-white shrink-0"
              />
              <div>
                <h3 className="text-xs font-semibold tracking-wide text-[#0A1931]">
                  {copy.deskTitle}
                </h3>
                <p className="text-xs text-slate-500">Cradle and Trails Tours</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#8A6608] shrink-0" aria-hidden="true" />
              <span>
                Cradle and Trails Tours ·{' '}
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    'Hello Cradle and Trails Tours! I want to book a safari.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-medium text-[#0A1931] underline underline-offset-4 hover:text-[#8A6608]"
                >
                  {CONTACT_PHONE_DISPLAY} (WhatsApp)
                </a>
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#8A6608] shrink-0" aria-hidden="true" />
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-slate-700 hover:text-[#0A1931] underline underline-offset-4"
              >
                {CONTACT_EMAIL}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-[#8A6608] shrink-0" aria-hidden="true" />
              <span>{copy.hours}</span>
            </div>
          </div>

          {savedPackages.length > 0 && (
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0A1931]">
                  {copy.shortlistTitle(savedPackages.length)}
                </h3>
                <span className="text-xs text-slate-500">{copy.clickToSelect}</span>
              </div>
              <ul className="divide-y divide-slate-200">
                {savedPackages.map((pkg) => (
                  <li key={pkg.id} className="py-2 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateForm({ packageId: pkg.id });
                        setPreferencesReviewed(true);
                      }}
                      className="w-full text-left flex items-center justify-between gap-3 py-1 text-sm hover:text-[#8A6608] transition-colors cursor-pointer"
                    >
                      <span className="font-medium text-[#0A1931] truncate">
                        {t.packages.items[pkg.id]?.title ?? pkg.title}
                      </span>
                      <span className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
                        {formatCurrency(pkg.priceUsd, currency)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Newsletter — Get 10% Off (CRADLE10) */}
          <div className="p-5 bg-[#0A1931] text-white rounded-xl space-y-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                {copy.promoEyebrow}
              </p>
              <h3 className="font-display text-lg font-semibold mt-0.5">
                {copy.promoHeading}
              </h3>
            </div>
            {newsSubscribedEmail ? (
              <div
                data-testid="newsletter-promo-confirmed"
                className="p-3 bg-white/10 border border-[#D4AF37]/40 rounded-lg text-xs text-slate-100 space-y-1"
              >
                <p className="font-semibold text-[#D4AF37]">
                  {copy.promoConfirmedTitle(newsSubscribedEmail)}
                </p>
                <p className="text-slate-300">{copy.promoConfirmedText}</p>
              </div>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                noValidate
                className="space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <label htmlFor="newsletter-email" className="sr-only">
                    {copy.promoHeading}
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={newsEmail}
                    onChange={(e) => {
                      setNewsEmail(e.target.value);
                      if (newsError) setNewsError('');
                    }}
                    placeholder={copy.promoPlaceholder}
                    className="flex-1 h-10 px-3 text-xs text-[#0A1931] bg-white rounded-lg placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 text-xs font-semibold text-[#0A1931] bg-[#D4AF37] hover:bg-[#C39C28] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copy.promoButton}
                  </button>
                </div>
                {newsError && (
                  <p role="alert" className="text-xs text-rose-300">
                    {newsError}
                  </p>
                )}
              </form>
            )}
          </div>

          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 text-xs text-slate-600 leading-relaxed">
            <h3 className="text-xs font-semibold text-[#0A1931]">
              {copy.termsHeading}
            </h3>
            <p>{copy.termsBody(currency)}</p>
            <p>{copy.privacyBody}</p>
            {onOpenPolicy && (
              <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-[#0A1931]">
                <button
                  type="button"
                  data-testid="booking-policy-terms"
                  onClick={() => onOpenPolicy('terms')}
                  className="hover:text-[#8A6608] underline underline-offset-4 cursor-pointer"
                >
                  Read Terms &amp; Conditions
                </button>
                <button
                  type="button"
                  data-testid="booking-policy-cancellation"
                  onClick={() => onOpenPolicy('cancellation')}
                  className="hover:text-[#8A6608] underline underline-offset-4 cursor-pointer"
                >
                  Cancellation Schedule
                </button>
                <button
                  type="button"
                  data-testid="booking-policy-privacy"
                  onClick={() => onOpenPolicy('privacy')}
                  className="hover:text-[#8A6608] underline underline-offset-4 cursor-pointer"
                >
                  Privacy Policy
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Validated Booking Form or Confirmation */}
        <div className="lg:col-span-7">
          {submittedRecord ? (
            <div
              data-testid="booking-confirmation"
              className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold text-[#8A6608]">
                    {copy.dossierEyebrow(submittedRecord.referenceId)}
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#0A1931] mt-1">
                    {copy.dossierGreeting(submittedRecord.fullName)}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    {copy.dossierSubtitle}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 bg-white border border-slate-200 rounded-xl text-sm">
                <div>
                  <dt className="text-xs text-slate-500">{copy.packageSelected}</dt>
                  <dd className="font-semibold text-[#0A1931] mt-0.5">
                    {submittedRecord.packageLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">{copy.dateAndGroup}</dt>
                  <dd className="text-[#0A1931] mt-0.5 tabular-nums">
                    {submittedRecord.travelDate} · {submittedRecord.travelers}{' '}
                    {submittedRecord.travelers === 1
                      ? copy.travelerSingular
                      : copy.travelerPlural}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">{copy.estimatedTotal}</dt>
                  <dd className="font-mono font-semibold text-[#0A1931] mt-0.5 tabular-nums">
                    {formatCurrency(submittedRecord.totalUsd, currency)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">{copy.depositToSecure}</dt>
                  <dd className="font-mono font-semibold text-[#8A6608] mt-0.5 tabular-nums">
                    {formatCurrency(submittedRecord.depositUsd, currency)}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={submittedRecord.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 inline-flex items-center gap-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.sendOnWhatsApp}</span>
                </a>

                {selectedPackage && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenPayModal(selectedPackage, submittedRecord.travelers)
                    }
                    className="px-5 py-3 text-sm font-semibold text-[#0A1931] bg-[#D4AF37] hover:bg-[#C39C28] rounded-lg transition-colors cursor-pointer"
                  >
                    {copy.payDepositBtn(
                      formatCurrency(submittedRecord.depositUsd, currency)
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="px-4 py-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copied ? copy.copied : copy.copyMessage}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSubmittedRecord(null)}
                className="text-xs font-medium text-slate-600 hover:text-[#0A1931] underline underline-offset-4 cursor-pointer"
              >
                {copy.editOrNew}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-label={copy.eyebrow}
              className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
            >
              {/* Step 1: Guest Details */}
              <div
                ref={detailsGroupRef}
                id="booking-step-group-details"
                className="space-y-4"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                  <h3 className="text-xs font-semibold text-[#0A1931] tracking-wide">
                    {copy.stepper.steps.details.groupHeading}
                  </h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {stepperState.steps[0].completedFields}/
                    {stepperState.steps[0].totalFields}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-name"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      {copy.fullNameLabel} <span className="text-rose-700">*</span>
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      value={formData.fullName}
                      onFocus={() => setFocusedStep('details')}
                      onChange={(e) => {
                        const nextPatch = { fullName: e.target.value };
                        onUpdateForm(nextPatch);
                        if (
                          focusedStep === 'details' &&
                          evaluateDetailsCompletion({ ...formData, ...nextPatch }).isComplete
                        ) {
                          setFocusedStep(null);
                        }
                        if (errors.fullName) {
                          setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }
                      }}
                      placeholder={copy.fullNamePlaceholder}
                      aria-invalid={Boolean(errors.fullName)}
                      className={`w-full h-11 px-3.5 text-sm text-[#0A1931] bg-white border rounded-lg focus:outline-none ${
                        errors.fullName
                          ? 'border-rose-600 focus:border-rose-600'
                          : 'border-slate-200 focus:border-[#0A1931]'
                      }`}
                    />
                    {errors.fullName && (
                      <p
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-700"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.fullName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      {copy.phoneLabel} <span className="text-rose-700">*</span>
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      value={formData.phone}
                      onFocus={() => setFocusedStep('details')}
                      onChange={(e) => {
                        const nextPatch = { phone: e.target.value };
                        onUpdateForm(nextPatch);
                        if (
                          focusedStep === 'details' &&
                          evaluateDetailsCompletion({ ...formData, ...nextPatch }).isComplete
                        ) {
                          setFocusedStep(null);
                        }
                        if (errors.phone) {
                          setErrors((prev) => ({ ...prev, phone: undefined }));
                        }
                      }}
                      placeholder="+254 799 558 380"
                      aria-invalid={Boolean(errors.phone)}
                      className={`w-full h-11 px-3.5 text-sm text-[#0A1931] bg-white border rounded-lg focus:outline-none ${
                        errors.phone
                          ? 'border-rose-600 focus:border-rose-600'
                          : 'border-slate-200 focus:border-[#0A1931]'
                      }`}
                    />
                    {errors.phone && (
                      <p
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-700"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-email"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    {copy.emailLabel} <span className="text-rose-700">*</span>
                  </label>
                  <input
                    id="booking-email"
                    type="email"
                    value={formData.email}
                    onFocus={() => setFocusedStep('details')}
                    onBlur={() => setFocusedStep(null)}
                    onChange={(e) => {
                      const nextPatch = { email: e.target.value };
                      onUpdateForm(nextPatch);
                      if (
                        focusedStep === 'details' &&
                        evaluateDetailsCompletion({ ...formData, ...nextPatch }).isComplete
                      ) {
                        setFocusedStep(null);
                      }
                      if (errors.email) {
                        setErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    placeholder={copy.promoPlaceholder}
                    aria-invalid={Boolean(errors.email)}
                    className={`w-full h-11 px-3.5 text-sm text-[#0A1931] bg-white border rounded-lg focus:outline-none ${
                      errors.email
                        ? 'border-rose-600 focus:border-rose-600'
                        : 'border-slate-200 focus:border-[#0A1931]'
                    }`}
                  />
                  {errors.email && (
                    <p
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-700"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Step 2: Trip Preferences */}
              <div
                ref={preferencesGroupRef}
                id="booking-step-group-preferences"
                className="space-y-4 pt-2"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                  <h3 className="text-xs font-semibold text-[#0A1931] tracking-wide">
                    {copy.stepper.steps.preferences.groupHeading}
                  </h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {stepperState.steps[1].completedFields}/
                    {stepperState.steps[1].totalFields}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-package"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      {copy.selectPackageLabel} <span className="text-rose-700">*</span>
                    </label>
                    <select
                      id="booking-package"
                      value={formData.packageId}
                      onFocus={() => setFocusedStep('preferences')}
                      onChange={(e) => {
                        onUpdateForm({ packageId: e.target.value });
                        setPreferencesReviewed(true);
                        setFocusedStep(null);
                      }}
                      className="w-full h-11 px-3.5 text-sm text-[#0A1931] bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931]"
                    >
                      {packages.map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {t.packages.items[pkg.id]?.title ?? pkg.title} —{' '}
                          {formatCurrency(pkg.priceUsd, currency)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-date"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      {copy.travelDateLabel} <span className="text-rose-700">*</span>
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      value={formData.travelDate}
                      onFocus={() => setFocusedStep('preferences')}
                      onChange={(e) => {
                        onUpdateForm({ travelDate: e.target.value });
                        setPreferencesReviewed(true);
                        setFocusedStep(null);
                        if (errors.travelDate) {
                          setErrors((prev) => ({ ...prev, travelDate: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.travelDate)}
                      className={`w-full h-11 px-3 text-sm text-[#0A1931] bg-white border rounded-lg focus:outline-none ${
                        errors.travelDate
                          ? 'border-rose-600 focus:border-rose-600'
                          : 'border-slate-200 focus:border-[#0A1931]'
                      }`}
                    />
                    {errors.travelDate && (
                      <p role="alert" className="mt-1.5 text-xs text-rose-700">
                        {errors.travelDate}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-travelers"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      {pricingCopy.adultsLabel}
                    </label>
                    <input
                      id="booking-travelers"
                      data-testid="booking-adults-input"
                      type="number"
                      min={1}
                      max={20}
                      value={adultsCount}
                      onFocus={() => setFocusedStep('preferences')}
                      onChange={(e) => {
                        const nextAdults = Math.max(
                          1,
                          Math.min(20, Math.floor(Number(e.target.value) || 1))
                        );
                        onUpdateForm({
                          travelers: Math.min(20, nextAdults + safeChildrenCount),
                        });
                        setPreferencesReviewed(true);
                        setFocusedStep(null);
                      }}
                      className="w-full h-11 px-3.5 font-mono text-sm text-[#0A1931] bg-white border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:border-[#0A1931]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-children"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      {pricingCopy.childrenLabel}
                    </label>
                    <input
                      id="booking-children"
                      data-testid="booking-children-input"
                      type="number"
                      min={0}
                      max={10}
                      value={safeChildrenCount}
                      onFocus={() => setFocusedStep('preferences')}
                      onChange={(e) => {
                        const nextChildren = Math.max(
                          0,
                          Math.min(10, Math.floor(Number(e.target.value) || 0))
                        );
                        onChangeChildrenCount(nextChildren);
                        onUpdateForm({
                          travelers: Math.min(20, adultsCount + nextChildren),
                        });
                        setPreferencesReviewed(true);
                        setFocusedStep(null);
                      }}
                      className="w-full h-11 px-3.5 font-mono text-sm text-[#0A1931] bg-white border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:border-[#0A1931]"
                    />
                    <p className="mt-1 text-[11px] text-slate-500">
                      {pricingCopy.childrenHint}
                    </p>
                  </div>
                </div>

                {/* Residency Status, Season & Rooming Calculator Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="booking-residency"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      {pricingCopy.residencyLabel}
                    </label>
                    <select
                      id="booking-residency"
                      data-testid="booking-residency-select"
                      value={residencyTier}
                      onFocus={() => setFocusedStep('preferences')}
                      onChange={(e) => {
                        onChangeResidencyTier(e.target.value as ResidencyTier);
                        setPreferencesReviewed(true);
                        setFocusedStep(null);
                      }}
                      className="w-full h-11 px-3 text-xs sm:text-sm text-[#0A1931] bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931]"
                    >
                      {(
                        ['non-resident', 'ea-resident', 'kenyan-citizen'] as const
                      ).map((tier) => (
                        <option key={tier} value={tier}>
                          {pricingCopy.residencyOptions[tier].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-season"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      {pricingCopy.seasonLabel}
                    </label>
                    <select
                      id="booking-season"
                      data-testid="booking-season-select"
                      value={seasonOverride}
                      onFocus={() => setFocusedStep('preferences')}
                      onChange={(e) => {
                        onChangeSeasonOverride(
                          e.target.value as SafariSeasonId | 'auto'
                        );
                        setPreferencesReviewed(true);
                        setFocusedStep(null);
                      }}
                      className="w-full h-11 px-3 text-xs sm:text-sm text-[#0A1931] bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931]"
                    >
                      <option value="auto">
                        {pricingCopy.seasonAutoOption} (
                        {
                          pricingCopy.seasonOptions[
                            detailedEstimate?.seasonId ?? 'shoulder'
                          ].badge
                        }
                        )
                      </option>
                      {(['peak', 'shoulder', 'green'] as const).map((season) => (
                        <option key={season} value={season}>
                          {pricingCopy.seasonOptions[season].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-rooming"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      {copy.roomingLabel}
                    </label>
                    <select
                      id="booking-rooming"
                      value={formData.roomPreference}
                      onFocus={() => setFocusedStep('preferences')}
                      onChange={(e) => {
                        onUpdateForm({
                          roomPreference: e.target.value as RoomPreference,
                        });
                        setPreferencesReviewed(true);
                        setFocusedStep(null);
                      }}
                      className="w-full h-11 px-3 text-xs sm:text-sm text-[#0A1931] bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931]"
                    >
                      <option value="shared">{copy.sharedTwin}</option>
                      <option value="private">{copy.privateRooming}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-message"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    {copy.messageLabel}
                  </label>
                  <textarea
                    id="booking-message"
                    rows={3}
                    value={formData.message}
                    onFocus={() => setFocusedStep('preferences')}
                    onChange={(e) => {
                      onUpdateForm({ message: e.target.value });
                      setPreferencesReviewed(true);
                      setFocusedStep(null);
                    }}
                    placeholder={copy.messagePlaceholder}
                    className="w-full p-3.5 text-sm text-[#0A1931] bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:border-[#0A1931]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="booking-referral-input"
                      className="block text-xs font-medium text-slate-700"
                    >
                      {t.loyalty.referral.bookingInputLabel}
                    </label>
                    {normalizeReferralCode(referralCode) && (
                      <span
                        data-testid="booking-referral-applied-badge"
                        className="text-[11px] font-semibold text-[#15803D]"
                      >
                        {t.loyalty.referral.appliedBadge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id="booking-referral-input"
                      data-testid="booking-referral-input"
                      type="text"
                      value={referralCode}
                      onChange={(e) => onReferralCodeChange?.(e.target.value)}
                      placeholder={t.loyalty.referral.bookingInputPlaceholder}
                      className="flex-1 h-10 px-3 text-xs sm:text-sm font-mono uppercase text-[#0A1931] bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931]"
                    />
                    {referralCode.trim() && (
                      <button
                        type="button"
                        onClick={() => onReferralCodeChange?.('')}
                        className="h-10 px-3 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        {t.loyalty.referral.clearAppliedBtn}
                      </button>
                    )}
                  </div>
                </div>

                {stepperState.detailsComplete && !stepperState.preferencesComplete && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      data-testid="booking-confirm-preferences-btn"
                      onClick={() => handleSelectStep('payment')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0A1931] bg-white border border-slate-300 hover:border-[#0A1931] rounded-lg transition-colors cursor-pointer"
                    >
                      <span>{copy.stepper.confirmPreferencesBtn}</span>
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {/* Step 3: Estimate & Payment */}
              <div
                ref={paymentGroupRef}
                id="booking-step-group-payment"
                className="space-y-4 pt-2"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                  <h3 className="text-xs font-semibold text-[#0A1931] tracking-wide">
                    {copy.stepper.steps.payment.groupHeading}
                  </h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {copy.stepper.completedSummary(stepperState.progressPercent)}
                  </span>
                </div>

                {addOnsEstimate.selectedItems.length > 0 && (
                  <div
                    data-testid="booking-selected-addons"
                    className="p-3.5 bg-[#FAF8F5] border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="font-semibold text-[#0A1931]">
                        {t.packages.addOns.selectedSummaryTitle(
                          addOnsEstimate.selectedItems.length
                        )}
                      </p>
                      <p className="text-slate-600 truncate">
                        {addOnsEstimate.selectedItems
                          .map(
                            (item) =>
                              t.packages.addOns.items[item.id]?.activity ??
                              item.activity
                          )
                          .join(' · ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-semibold text-[#8A6608] tabular-nums">
                        +{formatCurrency(addOnsEstimate.midpointTotalUsd, currency)}
                      </span>
                      {onClearAddOns && (
                        <button
                          type="button"
                          onClick={onClearAddOns}
                          className="text-slate-500 hover:text-[#0A1931] underline cursor-pointer"
                        >
                          {t.packages.addOns.clearAddOnsBtn}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {liveEstimate && detailedEstimate && (
                  <div
                    data-testid="booking-rate-breakdown"
                    className="p-4 bg-white border border-slate-200 rounded-xl space-y-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                      <span className="text-xs font-semibold text-[#0A1931]">
                        {pricingCopy.breakdownTitle}
                      </span>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
                        <span
                          data-testid="booking-residency-badge"
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[#0A1931]"
                        >
                          {pricingCopy.residencyOptions[detailedEstimate.residencyTier].label}
                        </span>
                        <span
                          data-testid="booking-season-badge"
                          className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[#8A6608]"
                        >
                          {pricingCopy.seasonOptions[detailedEstimate.seasonId].badge}
                        </span>
                      </div>
                    </div>

                    <dl className="space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center justify-between gap-2">
                        <dt>
                          {pricingCopy.adultsLine(
                            detailedEstimate.adults,
                            formatCurrency(detailedEstimate.effectiveAdultUnitUsd, currency)
                          )}
                        </dt>
                        <dd className="font-mono text-[#0A1931] tabular-nums">
                          {formatCurrency(detailedEstimate.adultSubtotalUsd, currency)}
                        </dd>
                      </div>

                      {detailedEstimate.children > 0 && (
                        <div className="flex items-center justify-between gap-2">
                          <dt>
                            {pricingCopy.childrenLine(
                              detailedEstimate.children,
                              formatCurrency(detailedEstimate.effectiveChildUnitUsd, currency)
                            )}
                          </dt>
                          <dd className="font-mono text-[#0A1931] tabular-nums">
                            {formatCurrency(detailedEstimate.childSubtotalUsd, currency)}
                          </dd>
                        </div>
                      )}

                      {detailedEstimate.residencySavingsUsd > 0 && (
                        <div className="flex items-center justify-between gap-2 text-[#15803D]">
                          <dt>
                            {pricingCopy.residencySavingsLine(
                              detailedEstimate.residencyDiscountPercent
                            )}
                          </dt>
                          <dd className="font-mono tabular-nums">
                            -{formatCurrency(detailedEstimate.residencySavingsUsd, currency)}
                          </dd>
                        </div>
                      )}

                      {detailedEstimate.roomUpgradeUsd > 0 && (
                        <div className="flex items-center justify-between gap-2">
                          <dt>{pricingCopy.privateRoomLine}</dt>
                          <dd className="font-mono text-[#0A1931] tabular-nums">
                            +{formatCurrency(detailedEstimate.roomUpgradeUsd, currency)}
                          </dd>
                        </div>
                      )}
                    </dl>

                    <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-slate-600">{copy.estimatedTotalLabel} </span>
                        <span
                          data-testid="booking-estimated-total"
                          className="font-mono font-semibold text-[#0A1931] tabular-nums"
                        >
                          {formatCurrency(effectiveTotalUsd, currency)}
                        </span>
                        {promoResult?.isApplied && (
                          <span className="ml-2 text-xs font-semibold text-[#15803D]">
                            {copy.promoAppliedTag}
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-medium text-[#8A6608] tabular-nums">
                        {copy.depositLabel}{' '}
                        {formatCurrency(effectiveDepositUsd, currency)}
                      </span>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    id="booking-submit-btn"
                    type="submit"
                    disabled={submitting}
                    className="py-3 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>{copy.bookOnWhatsApp}</span>
                  </button>

                  {selectedPackage && (
                    <button
                      type="button"
                      onClick={() => {
                        setPreferencesReviewed(true);
                        setFocusedStep('payment');
                        onOpenPayModal(
                          selectedPackage,
                          Math.max(1, formData.travelers)
                        );
                      }}
                      className="py-3 px-4 text-sm font-semibold text-[#0A1931] bg-[#D4AF37] hover:bg-[#C39C28] rounded-lg transition-colors cursor-pointer"
                    >
                      {copy.payNowMethods}
                    </button>
                  )}
                </div>

                {selectedPackage && onOpenBrochure && (
                  <button
                    type="button"
                    data-testid="booking-pdf-brochure-btn"
                    onClick={() =>
                      onOpenBrochure({
                        target: { kind: 'standard', pkgId: selectedPackage.id },
                        travelers: Math.max(1, formData.travelers),
                        roomPreference: formData.roomPreference,
                      })
                    }
                    className="w-full py-2.5 px-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0A1931] bg-white border border-slate-200 hover:border-[#D4AF37] hover:bg-[#FAF8F5] rounded-lg transition-colors cursor-pointer"
                  >
                    <FileText
                      className="w-3.5 h-3.5 text-[#8A6608]"
                      aria-hidden="true"
                    />
                    <span>{t.brochure.buttonLabel}</span>
                  </button>
                )}

                <p className="text-xs text-slate-500 text-center">
                  {copy.securityNote}
                  {onOpenPolicy && (
                    <>
                      {' · '}
                      <button
                        type="button"
                        onClick={() => onOpenPolicy('cancellation')}
                        className="underline hover:text-[#0A1931] cursor-pointer"
                      >
                        Cancellation Policy
                      </button>
                    </>
                  )}
                </p>
              </div>
            </form>
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
