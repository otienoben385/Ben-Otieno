import { useMemo, useState } from 'react';
import {
  Check,
  Compass,
  Leaf,
  Minus,
  Plus,
  TrainFront,
  Trees,
} from 'lucide-react';
import { TOUR_PACKAGES } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  calculatePackageCarbonFootprint,
  EAST_AFRICA_ECO_OFFSETS,
  type EcoOffsetOption,
  type TransportEmissionMode,
} from '../utils/carbonFootprint';
import { formatCurrency, type CurrencyCode } from '../utils/travelLogic';

interface CarbonFootprintSectionProps {
  currency: CurrencyCode;
  selectedPackageId: string;
  travelers: number;
  onChangeTravelers: (travelers: number) => void;
  onBookEcoPlan: (packageId: string, ecoNote: string) => void;
}

export function CarbonFootprintSection({
  currency,
  selectedPackageId,
  travelers,
  onChangeTravelers,
  onBookEcoPlan,
}: CarbonFootprintSectionProps) {
  const { t } = useI18n();
  const copy = t.carbon;

  const [activePackageId, setActivePackageId] = useState<string>(
    selectedPackageId || TOUR_PACKAGES[0].id
  );
  const [transportMode, setTransportMode] =
    useState<TransportEmissionMode>('standard');
  const [selectedOffsetIds, setSelectedOffsetIds] = useState<
    Array<EcoOffsetOption['id']>
  >(['mara-reforestation']);

  const resolvedPkgId = TOUR_PACKAGES.some((p) => p.id === activePackageId)
    ? activePackageId
    : TOUR_PACKAGES[0].id;

  const estimate = useMemo(
    () =>
      calculatePackageCarbonFootprint({
        packageId: resolvedPkgId,
        travelers,
        transportMode,
        selectedOffsetIds,
      }),
    [resolvedPkgId, travelers, transportMode, selectedOffsetIds]
  );

  const toggleOffset = (id: EcoOffsetOption['id']) => {
    setSelectedOffsetIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activePackageTitle =
    t.packages.items[resolvedPkgId]?.title ??
    TOUR_PACKAGES.find((p) => p.id === resolvedPkgId)?.title ??
    resolvedPkgId;

  const totalBarBase = Math.max(1, estimate.grossTotalKg);
  const drivePct = Math.round((estimate.safariDriveKg / totalBarBase) * 100);
  const transitPct = Math.round((estimate.transitKg / totalBarBase) * 100);
  const lodgePct = Math.max(0, 100 - drivePct - transitPct);

  const handleApplyEcoPlan = () => {
    const selectedOffsetNames = selectedOffsetIds
      .map((id) => copy.offsets[id].title)
      .join(', ');
    const modeLabel =
      estimate.transportMode === 'sgr-eco'
        ? copy.modeSgrEco
        : copy.modeStandard;
    const note = `Eco Plan (${activePackageTitle}): ${modeLabel}, ${estimate.grossTotalKg} kg CO2e group footprint (${estimate.netRemainingKg} kg net after offsets: ${selectedOffsetNames || 'None'}).`;
    onBookEcoPlan(resolvedPkgId, note);
  };

  return (
    <section
      id="carbon"
      data-testid="carbon-footprint-section"
      className="scroll-mt-20 py-14 lg:py-16 bg-white border-b border-slate-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-slate-200 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#15803D] tracking-wide mb-2">
              {copy.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0A1931] text-balance">
              {copy.heading}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#15803D] self-start lg:self-auto">
            <Trees className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {copy.treesEquivalent(estimate.treesEquivalent)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Controls: Package, Group Size, Transport Mode + Emissions Metrics */}
          <div className="lg:col-span-7 bg-[#FAF8F5] border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              <div className="sm:col-span-8">
                <label
                  htmlFor="carbon-package-select"
                  className="block text-xs font-semibold text-[#0A1931] mb-1.5"
                >
                  {copy.packageLabel}
                </label>
                <select
                  id="carbon-package-select"
                  data-testid="carbon-package-select"
                  value={resolvedPkgId}
                  onChange={(e) => setActivePackageId(e.target.value)}
                  className="w-full h-10 px-3 text-sm font-medium text-[#0A1931] bg-white border border-slate-200 rounded-lg cursor-pointer focus:outline-none focus:border-[#0A1931]"
                >
                  {TOUR_PACKAGES.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {t.packages.items[pkg.id]?.title ?? pkg.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-4">
                <span className="block text-xs font-semibold text-[#0A1931] mb-1.5">
                  {copy.travelersLabel}
                </span>
                <div className="flex items-center justify-between h-10 px-2 bg-white border border-slate-200 rounded-lg">
                  <button
                    type="button"
                    aria-label="Decrease travelers"
                    onClick={() => onChangeTravelers(Math.max(1, travelers - 1))}
                    className="w-7 h-7 inline-flex items-center justify-center rounded-md text-slate-600 hover:text-[#0A1931] hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span
                    data-testid="carbon-travelers-count"
                    className="font-mono text-sm font-semibold text-[#0A1931] tabular-nums"
                  >
                    {travelers}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase travelers"
                    onClick={() => onChangeTravelers(Math.min(20, travelers + 1))}
                    className="w-7 h-7 inline-flex items-center justify-center rounded-md text-slate-600 hover:text-[#0A1931] hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Transport Mode Toggle */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0A1931]">
                  {copy.modeLabel}
                </span>
                {estimate.sgrEligible && estimate.sgrSavingsKg > 0 && (
                  <span
                    data-testid="carbon-sgr-savings-badge"
                    className="text-xs font-semibold text-[#15803D] tabular-nums"
                  >
                    {copy.sgrSavingsBadge(estimate.sgrSavingsKg)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  data-testid="carbon-mode-standard"
                  aria-pressed={estimate.transportMode === 'standard'}
                  onClick={() => setTransportMode('standard')}
                  className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
                    estimate.transportMode === 'standard'
                      ? 'bg-[#0A1931] border-[#0A1931] text-white'
                      : 'bg-white border-slate-200 text-[#0A1931] hover:border-slate-300'
                  }`}
                >
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{copy.modeStandard}</span>
                </button>

                <button
                  type="button"
                  data-testid="carbon-mode-sgr"
                  aria-pressed={estimate.transportMode === 'sgr-eco'}
                  disabled={!estimate.sgrEligible}
                  onClick={() => setTransportMode('sgr-eco')}
                  className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold transition-colors flex items-center gap-2 ${
                    !estimate.sgrEligible
                      ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      : estimate.transportMode === 'sgr-eco'
                        ? 'bg-[#15803D] border-[#15803D] text-white cursor-pointer'
                        : 'bg-white border-slate-200 text-[#0A1931] hover:border-emerald-400 cursor-pointer'
                  }`}
                >
                  <TrainFront className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{copy.modeSgrEco}</span>
                </button>
              </div>

              {!estimate.sgrEligible && (
                <p className="text-xs text-slate-500 leading-relaxed">
                  {copy.sgrUnavailableNote}
                </p>
              )}
            </div>

            {/* Key KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl">
                <p className="text-[11px] font-medium text-slate-500">
                  {copy.perGuestLabel}
                </p>
                <p
                  data-testid="carbon-per-guest-kg"
                  className="mt-1 font-mono text-xl font-semibold text-[#0A1931] tabular-nums"
                >
                  {estimate.perGuestKg} kg
                </p>
              </div>
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl">
                <p className="text-[11px] font-medium text-slate-500">
                  {copy.groupTotalLabel}
                </p>
                <p
                  data-testid="carbon-group-total-kg"
                  className="mt-1 font-mono text-xl font-semibold text-[#0A1931] tabular-nums"
                >
                  {estimate.grossTotalKg} kg
                </p>
              </div>
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                <p className="text-[11px] font-semibold text-[#15803D]">
                  {copy.netFootprintLabel}
                </p>
                <p
                  data-testid="carbon-net-remaining-kg"
                  className="mt-1 font-mono text-xl font-semibold text-[#15803D] tabular-nums"
                >
                  {estimate.netRemainingKg} kg
                </p>
              </div>
            </div>

            {/* Stacked Visual Breakdown Bar */}
            <div className="space-y-2.5 pt-2 border-t border-slate-200">
              <p className="text-xs font-semibold text-[#0A1931]">
                {copy.breakdownTitle}
              </p>
              <div className="h-3 w-full rounded-full bg-slate-200 overflow-hidden flex">
                <div
                  className="h-full bg-[#0A1931] transition-all duration-300"
                  style={{ width: `${drivePct}%` }}
                />
                <div
                  className="h-full bg-[#D4AF37] transition-all duration-300"
                  style={{ width: `${transitPct}%` }}
                />
                <div
                  className="h-full bg-[#15803D] transition-all duration-300"
                  style={{ width: `${lodgePct}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div className="flex items-center justify-between gap-2 text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#0A1931]" aria-hidden="true" />
                    {copy.driveLabel}
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    {estimate.safariDriveKg} kg
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#D4AF37]" aria-hidden="true" />
                    {copy.transitLabel}
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    {estimate.transitKg} kg
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#15803D]" aria-hidden="true" />
                    {copy.lodgingLabel}
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    {estimate.lodgingKg} kg
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: East African Eco-Offset Projects + Apply to Booking CTA */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#0A1931]">
                {copy.offsetsHeading}
              </h3>
              <p className="text-xs text-slate-600 mt-1">{copy.offsetsSubtitle}</p>
            </div>

            <div className="space-y-2.5">
              {EAST_AFRICA_ECO_OFFSETS.map((opt) => {
                const isSelected = selectedOffsetIds.includes(opt.id);
                const offsetCopy = copy.offsets[opt.id];
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`carbon-offset-card-${opt.id}`}
                    aria-pressed={isSelected}
                    onClick={() => toggleOffset(opt.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/70 border-[#15803D] ring-1 ring-[#15803D]/20'
                        : 'bg-[#FAF8F5] border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#8A6608]">
                          {offsetCopy.location}
                        </p>
                        <h4 className="text-sm font-semibold text-[#0A1931] mt-0.5">
                          {offsetCopy.title}
                        </h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {offsetCopy.impactNote}
                        </p>
                      </div>
                      <div className="text-right shrink-0 space-y-1">
                        <span className="font-mono text-sm font-semibold text-[#0A1931] tabular-nums block">
                          {formatCurrency(opt.costUsdPerUnit, currency)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[#15803D] tabular-nums">
                          {isSelected && (
                            <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                          )}
                          {copy.offsetPerGuest(opt.kgOffsetPerUnit)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-slate-600">
                {copy.netAfterOffsetsLabel}
              </span>
              <span
                data-testid="carbon-offset-summary"
                className="font-mono text-sm font-semibold text-[#15803D] tabular-nums whitespace-nowrap"
              >
                {estimate.netRemainingKg} kg net (-{estimate.selectedOffsetKg} kg · +{formatCurrency(estimate.selectedOffsetCostUsd, currency)})
              </span>
            </div>

            <button
              type="button"
              data-testid="carbon-apply-booking-btn"
              onClick={handleApplyEcoPlan}
              className="w-full px-4 py-3 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              <Leaf className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
              <span>{copy.ecoBookBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
