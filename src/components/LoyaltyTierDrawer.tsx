import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Compass,
  Copy,
  Crown,
  Gift,
  History,
  Lock,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  buildConciergeWhatsAppUrl,
  formatCurrency,
  type CurrencyCode,
} from '../utils/travelLogic';
import {
  LOYALTY_TIERS,
  buildReferralShareUrl,
  summarizeLoyaltyPoints,
  type BookingHistoryEntry,
  type LoyaltyTierId,
  type LoyaltyTierStatus,
} from '../utils/loyalty';

interface LoyaltyTierDrawerProps {
  isOpen: boolean;
  loyaltyStatus: LoyaltyTierStatus;
  bookingHistory: BookingHistoryEntry[];
  currency: CurrencyCode;
  myReferralCode: string;
  onRegenerateReferralCode: () => void;
  onClose: () => void;
  onBookSafariClick: () => void;
  onClearHistory: () => void;
}

export function LoyaltyTierIcon({
  tierId,
  className = 'w-4 h-4',
}: {
  tierId: LoyaltyTierId;
  className?: string;
}) {
  switch (tierId) {
    case 'platinum':
      return <Crown className={className} aria-hidden="true" />;
    case 'gold':
      return <Award className={className} aria-hidden="true" />;
    case 'silver':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'explorer':
    default:
      return <Compass className={className} aria-hidden="true" />;
  }
}

export function LoyaltyTierDrawer({
  isOpen,
  loyaltyStatus,
  bookingHistory,
  currency,
  myReferralCode,
  onRegenerateReferralCode,
  onClose,
  onBookSafariClick,
  onClearHistory,
}: LoyaltyTierDrawerProps) {
  const { t } = useI18n();
  const copy = t.loyalty;
  const [referralCopied, setReferralCopied] = useState(false);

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

  const activeTierCopy = copy.tiers[loyaltyStatus.tierId];
  const nextTierCopy = loyaltyStatus.nextTierId
    ? copy.tiers[loyaltyStatus.nextTierId]
    : null;

  const pointsSummary = summarizeLoyaltyPoints(bookingHistory);
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://cradletrailstours.com';
  const shareReferralUrl = buildReferralShareUrl(origin, myReferralCode);

  const handleCopyReferral = async () => {
    try {
      await navigator.clipboard.writeText(shareReferralUrl);
    } catch {
      // Fallback handled cleanly
    }
    setReferralCopied(true);
    setTimeout(() => setReferralCopied(false), 2000);
  };

  const whatsappPerksHref = buildConciergeWhatsAppUrl(
    `Hello Cradle and Trails Tours! My Cradle & Trails Loyalty Status is ${activeTierCopy.name} (${loyaltyStatus.bookingCount} recorded ${loyaltyStatus.bookingCount === 1 ? 'booking' : 'bookings'}, ${loyaltyStatus.discountPct}% returning benefit, ${pointsSummary.totalPoints} loyalty points). I'd like to plan my next safari!`
  );

  const whatsappReferralShareHref = `https://wa.me/?text=${encodeURIComponent(
    `Plan your Kenya & Tanzania safari with Cradle and Trails Tours and earn +150 bonus loyalty points using my referral link: ${shareReferralUrl}`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0A1931]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="loyalty-drawer-title"
        data-testid="loyalty-tier-drawer"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg h-full bg-white border-l border-slate-200 shadow-2xl flex flex-col"
      >
        {/* Top Navy Header */}
        <div className="px-6 py-4 bg-[#0A1931] text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#D4AF37] text-[#0A1931] inline-flex items-center justify-center shrink-0">
              <LoyaltyTierIcon tierId={loyaltyStatus.tierId} className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                {copy.eyebrow}
              </p>
              <h2
                id="loyalty-drawer-title"
                className="font-display text-lg font-semibold truncate"
              >
                {copy.heading}
              </h2>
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

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {copy.subtitle}
          </p>

          {/* Active Tier Summary Card */}
          <div
            data-testid="loyalty-status-summary"
            className={`p-5 rounded-2xl border space-y-4 ${
              loyaltyStatus.tierId === 'platinum'
                ? 'bg-[#0A1931] text-white border-[#0A1931]'
                : loyaltyStatus.tierId === 'gold'
                  ? 'bg-amber-50/80 text-[#0A1931] border-[#D4AF37]'
                  : loyaltyStatus.tierId === 'silver'
                    ? 'bg-slate-100 text-[#0A1931] border-slate-300'
                    : 'bg-slate-50 text-[#0A1931] border-slate-200'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2.5">
              <div>
                <p
                  className={`text-[11px] font-semibold uppercase tracking-wider ${
                    loyaltyStatus.tierId === 'platinum'
                      ? 'text-[#D4AF37]'
                      : 'text-[#8A6608]'
                  }`}
                >
                  {copy.activePerkLabel}
                </p>
                <h3
                  data-testid="loyalty-drawer-tier-name"
                  className="font-display text-2xl font-semibold mt-0.5"
                >
                  {activeTierCopy.name}
                </h3>
              </div>

              <span
                data-testid="loyalty-drawer-bookings-count"
                className={`font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 px-2.5 py-1 rounded-md border ${
                  loyaltyStatus.tierId === 'platinum'
                    ? 'bg-white/10 border-white/20 text-[#D4AF37]'
                    : 'bg-white border-slate-200 text-[#0A1931]'
                }`}
              >
                {copy.bookingsCountLabel(loyaltyStatus.bookingCount)}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-semibold">{activeTierCopy.perkHeadline}</p>
              <p
                className={`text-xs leading-relaxed ${
                  loyaltyStatus.tierId === 'platinum'
                    ? 'text-slate-300'
                    : 'text-slate-600'
                }`}
              >
                {activeTierCopy.perkDescription}
              </p>
            </div>

            {/* Progress Bar to Next Tier */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  data-testid="loyalty-progress-label"
                  className={
                    loyaltyStatus.tierId === 'platinum'
                      ? 'text-slate-200'
                      : 'text-slate-700 font-medium'
                  }
                >
                  {nextTierCopy
                    ? copy.progressNextLabel(
                        loyaltyStatus.bookingsToNextTier,
                        nextTierCopy.name
                      )
                    : copy.maxTierReached}
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {loyaltyStatus.progressPercent}%
                </span>
              </div>
              <div
                className={`h-2 w-full rounded-full overflow-hidden ${
                  loyaltyStatus.tierId === 'platinum'
                    ? 'bg-white/15'
                    : 'bg-slate-200'
                }`}
              >
                <div
                  className="h-full bg-[#D4AF37] transition-all duration-300"
                  style={{ width: `${loyaltyStatus.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Traveler Referral & Loyalty Points Module */}
          <div
            data-testid="loyalty-referral-module"
            className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#D4AF37]/60 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#0A1931] flex items-center gap-1.5">
                  <Gift className="w-4 h-4 text-[#8A6608] shrink-0" aria-hidden="true" />
                  <span>{copy.referral.heading}</span>
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {copy.referral.subtitle}
                </p>
              </div>
            </div>

            {/* Points & Referred Bookings Stats */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 bg-white border border-slate-200 rounded-xl">
                <p className="text-[11px] font-medium text-slate-500">
                  {copy.referral.pointsStatLabel}
                </p>
                <p
                  data-testid="loyalty-total-points"
                  className="font-mono text-lg font-semibold text-[#0A1931] tabular-nums mt-0.5"
                >
                  {pointsSummary.totalPoints}
                </p>
              </div>
              <div className="p-3 bg-white border border-slate-200 rounded-xl">
                <p className="text-[11px] font-medium text-slate-500">
                  {copy.referral.referredCountLabel}
                </p>
                <p
                  data-testid="loyalty-referred-count"
                  className="font-mono text-lg font-semibold text-[#15803D] tabular-nums mt-0.5"
                >
                  {pointsSummary.referredBookingsCount}
                </p>
              </div>
            </div>

            {/* Unique Referral Code + Link Generator */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {copy.referral.yourCodeLabel}
                </span>
                <button
                  type="button"
                  data-testid="regenerate-referral-btn"
                  onClick={onRegenerateReferralCode}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A6608] hover:text-[#0A1931] cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{copy.referral.regenerateBtn}</span>
                </button>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1.5">
                <p
                  data-testid="my-referral-code"
                  className="font-mono text-sm font-semibold text-[#0A1931]"
                >
                  {myReferralCode}
                </p>
                <p
                  data-testid="my-referral-url"
                  className="font-mono text-[11px] text-slate-500 break-all select-all"
                >
                  {shareReferralUrl}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="copy-referral-link-btn"
                  onClick={handleCopyReferral}
                  className="w-full py-2 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {referralCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                      <span>{copy.referral.copiedLinkBtn}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                      <span>{copy.referral.copyLinkBtn}</span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappReferralShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#15803D] bg-white border border-slate-200 hover:border-[#15803D]/50 rounded-lg transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.referral.shareWhatsAppBtn}</span>
                </a>
              </div>

              <p className="text-[11px] text-slate-600 leading-relaxed">
                {copy.referral.bonusRuleHint}
              </p>
            </div>
          </div>

          {/* All 4 Loyalty Tier Milestones */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {copy.milestonesHeading}
            </h3>
            <div className="space-y-2">
              {LOYALTY_TIERS.map((tier, index) => {
                const tierCopy = copy.tiers[tier.id];
                const isCurrent = loyaltyStatus.tierId === tier.id;
                const isUnlocked = loyaltyStatus.tierLevel >= index;

                return (
                  <div
                    key={tier.id}
                    data-testid={`loyalty-milestone-${tier.id}`}
                    className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                      isCurrent
                        ? 'bg-white border-[#0A1931] ring-1 ring-[#0A1931]/15'
                        : isUnlocked
                          ? 'bg-slate-50 border-slate-200'
                          : 'bg-white border-slate-200 opacity-75'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 ${
                          isCurrent
                            ? 'bg-[#0A1931] text-[#D4AF37]'
                            : isUnlocked
                              ? 'bg-amber-50 text-[#8A6608] border border-[#D4AF37]/50'
                              : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        <LoyaltyTierIcon tierId={tier.id} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-sm font-semibold text-[#0A1931]">
                            {tierCopy.name}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                            {tierCopy.requirementLabel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {tierCopy.perkHeadline}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                        isCurrent
                          ? 'text-[#0A1931]'
                          : isUnlocked
                            ? 'text-[#15803D]'
                            : 'text-slate-400'
                      }`}
                    >
                      {isUnlocked ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Lock className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>
                        {isCurrent
                          ? copy.currentBadge
                          : isUnlocked
                            ? copy.unlockedBadge
                            : copy.lockedBadge(tier.minBookings)}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Booking History List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
                <span>{copy.historyHeading}</span>
              </h3>
              {bookingHistory.length > 0 && (
                <button
                  type="button"
                  data-testid="loyalty-clear-history-btn"
                  onClick={onClearHistory}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-700 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.clearHistoryBtn}</span>
                </button>
              )}
            </div>

            {bookingHistory.length === 0 ? (
              <div
                data-testid="loyalty-empty-history"
                className="p-6 text-center bg-slate-50 border border-slate-200 rounded-xl space-y-3"
              >
                <p className="font-display text-base font-semibold text-[#0A1931]">
                  {copy.emptyHistoryTitle}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {copy.emptyHistoryBody}
                </p>
                <button
                  type="button"
                  onClick={onBookSafariClick}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors cursor-pointer"
                >
                  <span>{copy.bookFirstBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <ul
                data-testid="loyalty-history-list"
                className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden"
              >
                {bookingHistory.map((item) => (
                  <li
                    key={item.referenceId}
                    className="p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-semibold text-[#8A6608]">
                        {item.referenceId}
                      </p>
                      <p className="text-sm font-semibold text-[#0A1931] truncate">
                        {t.packages.items[item.packageId]?.title ?? item.packageTitle}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                        {item.travelDate} · {copy.guestCountShort(item.travelers)}
                      </p>
                      {(item.referredByCode || item.loyaltyPoints) && (
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-mono">
                          {typeof item.loyaltyPoints === 'number' && (
                            <span className="text-[#15803D] font-semibold tabular-nums">
                              {copy.referral.pointsBadge(item.loyaltyPoints)}
                            </span>
                          )}
                          {item.referredByCode && (
                            <span className="text-[#8A6608] font-semibold">
                              · {copy.referral.referredByTag(item.referredByCode)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-sm font-semibold text-[#0A1931] tabular-nums">
                        {formatCurrency(item.totalUsd, currency)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-2.5 shrink-0">
          {loyaltyStatus.isReturningCustomer ? (
            <a
              href={whatsappPerksHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{copy.askBenLoyaltyBtn}</span>
            </a>
          ) : null}

          <button
            type="button"
            onClick={onBookSafariClick}
            className="w-full py-2.5 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#0A1931] bg-[#D4AF37] hover:bg-[#C39C28] rounded-lg transition-colors cursor-pointer"
          >
            <span>
              {loyaltyStatus.isReturningCustomer
                ? copy.bookAgainBtn
                : copy.bookFirstBtn}
            </span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
