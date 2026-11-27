import { useMemo, useState, type DragEvent } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  BedDouble,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  FileText,
  GripVertical,
  MessageCircle,
  Minus,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { BrochureTarget } from '../utils/packageBrochure';
import {
  MULTI_COUNTRY_CIRCUITS,
  buildChronologicalTimeline,
  buildMultiCountryBookingNote,
  buildMultiCountryWhatsAppMessage,
  filterMultiCountryCircuits,
  getCircuitTierPriceUsd,
  reorderRouteStops,
  type CircuitBudgetTier,
  type MultiCountryCircuit,
  type MultiCountryFilter,
} from '../utils/multiCountry';
import {
  buildConciergeWhatsAppUrl,
  formatCurrency,
  type CurrencyCode,
} from '../utils/travelLogic';

interface MultiCountryCircuitsSectionProps {
  currency: CurrencyCode;
  travelers: number;
  travelDate: string;
  onPlanMultiCountryRoute: (params: {
    packageId: string;
    bookingNote: string;
  }) => void;
  onOpenBrochure?: (params: {
    target: BrochureTarget;
    budgetTier: CircuitBudgetTier;
  }) => void;
}

const DEFAULT_TIER_BY_CIRCUIT: Record<MultiCountryCircuit['id'], CircuitBudgetTier> = {
  'classic-safari-beach': 'mid-range',
  'coastal-kilimanjaro-loop': 'mid-range',
  'big-five-gorillas': 'mid-range',
  'grand-east-africa-loop': 'mid-range',
};

export function MultiCountryCircuitsSection({
  currency,
  travelers,
  travelDate,
  onPlanMultiCountryRoute,
  onOpenBrochure,
}: MultiCountryCircuitsSectionProps) {
  const { language, t } = useI18n();
  const copy = t.multiCountry;
  const [activeFilter, setActiveFilter] = useState<MultiCountryFilter>('all');
  const [selectedTiers, setSelectedTiers] = useState<
    Record<MultiCountryCircuit['id'], CircuitBudgetTier>
  >(DEFAULT_TIER_BY_CIRCUIT);
  const [expandedBrochures, setExpandedBrochures] = useState<
    Record<MultiCountryCircuit['id'], boolean>
  >({
    'classic-safari-beach': false,
    'coastal-kilimanjaro-loop': false,
    'big-five-gorillas': false,
    'grand-east-africa-loop': false,
  });
  const [stopOrderByCircuit, setStopOrderByCircuit] = useState<
    Partial<Record<MultiCountryCircuit['id'], number[]>>
  >({});
  const [dragState, setDragState] = useState<{
    circuitId: MultiCountryCircuit['id'];
    fromIndex: number;
  } | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<{
    circuitId: MultiCountryCircuit['id'];
    index: number;
  } | null>(null);

  const visibleCircuits = useMemo(
    () => filterMultiCountryCircuits(MULTI_COUNTRY_CIRCUITS, activeFilter),
    [activeFilter]
  );

  const filterTabs: Array<{ value: MultiCountryFilter; label: string }> = [
    { value: 'all', label: copy.filters.all },
    { value: 'kenya-tanzania', label: copy.filters.kenyaTanzania },
    { value: 'primate-extension', label: copy.filters.primateExtension },
  ];

  const handleSelectTier = (
    circuitId: MultiCountryCircuit['id'],
    tier: CircuitBudgetTier
  ) => {
    setSelectedTiers((prev) => ({
      ...prev,
      [circuitId]: tier,
    }));
  };

  const handleToggleBrochure = (circuitId: MultiCountryCircuit['id']) => {
    setExpandedBrochures((prev) => ({
      ...prev,
      [circuitId]: !prev[circuitId],
    }));
  };

  const getOrderIndices = (
    circuitId: MultiCountryCircuit['id'],
    totalStops: number
  ): number[] => {
    const custom = stopOrderByCircuit[circuitId];
    if (custom && custom.length === totalStops) {
      return custom;
    }
    return Array.from({ length: totalStops }, (_, i) => i);
  };

  const moveStopIndex = (
    circuitId: MultiCountryCircuit['id'],
    totalStops: number,
    fromIndex: number,
    toIndex: number
  ) => {
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= totalStops) return;
    setStopOrderByCircuit((prev) => {
      const base =
        prev[circuitId] && prev[circuitId]!.length === totalStops
          ? prev[circuitId]!
          : Array.from({ length: totalStops }, (_, i) => i);
      const reordered = reorderRouteStops(
        base.map(String),
        fromIndex,
        toIndex
      ).map(Number);
      return {
        ...prev,
        [circuitId]: reordered,
      };
    });
  };

  const resetCircuitOrder = (circuitId: MultiCountryCircuit['id']) => {
    setStopOrderByCircuit((prev) => {
      const next = { ...prev };
      delete next[circuitId];
      return next;
    });
  };

  const handleDragStart = (
    e: DragEvent<HTMLLIElement>,
    circuitId: MultiCountryCircuit['id'],
    index: number
  ) => {
    setDragState({ circuitId, fromIndex: index });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `${circuitId}:${index}`);
  };

  const handleDragOver = (
    e: DragEvent<HTMLLIElement>,
    circuitId: MultiCountryCircuit['id'],
    index: number
  ) => {
    if (!dragState || dragState.circuitId !== circuitId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (
      !dragOverTarget ||
      dragOverTarget.circuitId !== circuitId ||
      dragOverTarget.index !== index
    ) {
      setDragOverTarget({ circuitId, index });
    }
  };

  const handleDrop = (
    e: DragEvent<HTMLLIElement>,
    circuitId: MultiCountryCircuit['id'],
    totalStops: number,
    toIndex: number
  ) => {
    e.preventDefault();
    if (dragState && dragState.circuitId === circuitId) {
      moveStopIndex(circuitId, totalStops, dragState.fromIndex, toIndex);
    }
    setDragState(null);
    setDragOverTarget(null);
  };

  const handleDragEnd = () => {
    setDragState(null);
    setDragOverTarget(null);
  };

  return (
    <section
      id="multi-country"
      className="scroll-mt-20 py-14 lg:py-16 bg-slate-50 border-y border-slate-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
              {copy.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0A1931] text-balance">
              {copy.heading}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={copy.filterAria}
            className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-slate-200 self-start lg:self-auto"
          >
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  role="tab"
                  type="button"
                  data-testid={`multi-country-filter-${tab.value}`}
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab.value)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A1931] ${
                    isActive
                      ? 'bg-[#0A1931] text-white'
                      : 'text-slate-600 hover:text-[#0A1931]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cross-Border Logistics, Handovers, Visas & Yellow Fever Brief */}
        <div
          data-testid="multi-country-trust-brief"
          className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <article className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-[#FAF8F5] border border-slate-200 flex items-center justify-center shrink-0 text-[#8A6608]">
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#0A1931]">
                {copy.trustBrief.borderTitle}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {copy.trustBrief.borderBody}
              </p>
            </div>
          </article>

          <article className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-[#FAF8F5] border border-slate-200 flex items-center justify-center shrink-0 text-[#15803D]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#0A1931]">
                {copy.trustBrief.visasHealthTitle}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {copy.trustBrief.visasHealthBody}
              </p>
            </div>
          </article>
        </div>

        <div
          data-testid="multi-country-grid"
          className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-start"
        >
          {visibleCircuits.map((circuit) => {
            const localized = copy.items[circuit.id];
            const activeTier = selectedTiers[circuit.id];
            const activeTierCopy = copy.tiers[activeTier];
            const activePriceUsd = getCircuitTierPriceUsd(circuit, activeTier);
            const isExpanded = expandedBrochures[circuit.id];

            const indices = getOrderIndices(circuit.id, localized.routeStops.length);
            const orderedStops = indices.map((origIdx) => localized.routeStops[origIdx]);
            const isCustomOrder = indices.some((origIdx, pos) => origIdx !== pos);
            const timeline = buildChronologicalTimeline({
              circuit,
              orderedStops,
              tier: activeTier,
              language,
            });

            const waMessage = buildMultiCountryWhatsAppMessage({
              theme: localized.theme,
              countries: localized.countries,
              duration: localized.duration,
              tierLabel: activeTierCopy.label,
              routeStops: orderedStops,
              startingPriceUsd: activePriceUsd,
              currency,
              travelers,
              travelDate,
              language,
            });
            const bookingNote = buildMultiCountryBookingNote({
              theme: localized.theme,
              countries: localized.countries,
              duration: localized.duration,
              tierLabel: activeTierCopy.label,
              tierPriceUsd: activePriceUsd,
              currency,
              routeStops: orderedStops,
              borderHandover: localized.borderHandover,
              language,
            });

            return (
              <article
                key={circuit.id}
                data-testid={`multi-country-card-${circuit.id}`}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 transition-colors hover:border-slate-300"
              >
                <div>
                  {/* Zero-pill unboxed metadata */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="font-semibold text-[#8A6608]">
                      {localized.countries}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-medium text-slate-700 tabular-nums">
                      {localized.duration}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-[#0A1931] mt-1.5">
                    {localized.theme}
                  </h3>

                  <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {localized.brochurePitch}
                  </p>

                  {/* Interactive Drag-and-Drop Route Flow Builder */}
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#0A1931]">
                          {copy.routeLabel}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {copy.builder.dragHint}
                        </p>
                      </div>
                      {isCustomOrder && (
                        <button
                          type="button"
                          data-testid={`mc-reset-order-${circuit.id}`}
                          onClick={() => resetCircuitOrder(circuit.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#8A6608] hover:text-[#0A1931] bg-amber-50/70 border border-[#D4AF37]/50 rounded-md cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{copy.builder.resetOrderBtn}</span>
                        </button>
                      )}
                    </div>

                    <ol
                      data-testid={`mc-stops-list-${circuit.id}`}
                      className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#0A1931]"
                    >
                      {orderedStops.map((stop, idx) => {
                        const isDragging =
                          dragState?.circuitId === circuit.id &&
                          dragState.fromIndex === idx;
                        const isDragOver =
                          dragOverTarget?.circuitId === circuit.id &&
                          dragOverTarget.index === idx;
                        return (
                          <li
                            key={`${circuit.id}-${stop}`}
                            data-testid={`mc-stop-item-${circuit.id}-${idx}`}
                            draggable
                            onDragStart={(e) => handleDragStart(e, circuit.id, idx)}
                            onDragOver={(e) => handleDragOver(e, circuit.id, idx)}
                            onDrop={(e) =>
                              handleDrop(e, circuit.id, orderedStops.length, idx)
                            }
                            onDragEnd={handleDragEnd}
                            className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border select-none transition-colors cursor-grab active:cursor-grabbing ${
                              isDragging
                                ? 'opacity-50 border-[#0A1931] bg-slate-100'
                                : isDragOver
                                  ? 'border-[#D4AF37] bg-amber-50 ring-1 ring-[#D4AF37]'
                                  : 'border-slate-200 bg-[#FAF8F5] hover:border-slate-300'
                            }`}
                          >
                            <GripVertical
                              className="w-3.5 h-3.5 text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="font-mono text-[10px] text-[#8A6608] tabular-nums">
                              {idx + 1}.
                            </span>
                            <span className="font-semibold text-[#0A1931]">{stop}</span>
                            <span className="inline-flex items-center ml-0.5 border-l border-slate-200 pl-1 gap-0.5">
                              <button
                                type="button"
                                data-testid={`mc-move-up-${circuit.id}-${idx}`}
                                aria-label={`${copy.builder.moveEarlierAria}: ${stop}`}
                                disabled={idx === 0}
                                onClick={() =>
                                  moveStopIndex(
                                    circuit.id,
                                    orderedStops.length,
                                    idx,
                                    idx - 1
                                  )
                                }
                                className="w-5 h-5 inline-flex items-center justify-center rounded text-slate-500 hover:text-[#0A1931] hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                              >
                                <ChevronLeft className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                data-testid={`mc-move-down-${circuit.id}-${idx}`}
                                aria-label={`${copy.builder.moveLaterAria}: ${stop}`}
                                disabled={idx === orderedStops.length - 1}
                                onClick={() =>
                                  moveStopIndex(
                                    circuit.id,
                                    orderedStops.length,
                                    idx,
                                    idx + 1
                                  )
                                }
                                className="w-5 h-5 inline-flex items-center justify-center rounded text-slate-500 hover:text-[#0A1931] hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                              >
                                <ChevronRight className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </span>
                            {idx < orderedStops.length - 1 && (
                              <ArrowRight
                                className="w-3 h-3 text-[#8A6608] shrink-0 ml-0.5"
                                aria-hidden="true"
                              />
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Interactive Chronological Journey Timeline */}
                  <div
                    data-testid={`multi-country-timeline-${circuit.id}`}
                    className="mt-4 p-4 rounded-xl bg-[#FAF8F5] border border-slate-200 space-y-3"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200/80">
                      <div>
                        <h4 className="text-xs font-semibold text-[#0A1931]">
                          {copy.builder.timelineHeading}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {copy.builder.timelineSubtitle}
                        </p>
                      </div>
                    </div>

                    <ol className="space-y-2.5">
                      {timeline.map((entry) => (
                        <li
                          key={`${circuit.id}-tl-${entry.index}-${entry.stopName}`}
                          className="relative pl-5 pb-1 last:pb-0"
                        >
                          {entry.transitToNext && (
                            <span
                              aria-hidden="true"
                              className="absolute left-[7px] top-4 bottom-[-10px] w-px bg-slate-300"
                            />
                          )}
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-[#0A1931] bg-[#D4AF37]"
                          />

                          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                            <div className="flex flex-wrap items-baseline gap-1.5">
                              <span className="font-mono text-[11px] font-semibold text-[#8A6608] tabular-nums">
                                {copy.builder.dayPrefix} {entry.dayStart}–{entry.dayEnd}
                              </span>
                              <span className="text-xs font-semibold text-[#0A1931]">
                                {entry.stopName}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                ({entry.countryTag})
                              </span>
                            </div>
                            <span className="font-mono text-[11px] text-slate-600 tabular-nums whitespace-nowrap">
                              {entry.nights}{' '}
                              {entry.nights === 1
                                ? copy.builder.nightsSingular
                                : copy.builder.nightsPlural}
                            </span>
                          </div>

                          <p className="mt-0.5 text-[11px] text-slate-600 flex items-center gap-1.5">
                            <BedDouble
                              className="w-3 h-3 text-[#8A6608] shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              {entry.stayTierLabel} · {entry.highlightNote}
                            </span>
                          </p>

                          {entry.transitToNext && (
                            <div className="mt-1.5 ml-0.5 px-2.5 py-1 rounded-md bg-white border border-slate-200/90 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                              <span className="inline-flex items-center gap-1 font-medium text-[#0A1931]">
                                <Clock
                                  className="w-3 h-3 text-[#8A6608] shrink-0"
                                  aria-hidden="true"
                                />
                                <span>
                                  {copy.builder.modes[entry.transitToNext.mode]}
                                </span>
                              </span>
                              <span className="font-mono text-slate-600 tabular-nums flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                <span>
                                  {entry.transitToNext.durationLabel} ·{' '}
                                  {entry.transitToNext.distanceLabel}
                                </span>
                                {entry.transitToNext.borderCrossing && (
                                  <span className="text-[#15803D] font-sans font-semibold">
                                    · {copy.builder.borderBadge}
                                  </span>
                                )}
                              </span>
                            </div>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Per-route border handover & visa readiness */}
                  <dl className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                    <div className="grid grid-cols-1 sm:grid-cols-[124px_1fr] gap-x-2 gap-y-0.5 items-baseline">
                      <dt className="font-semibold text-[#0A1931]">
                        {copy.borderHandoverTag}:
                      </dt>
                      <dd className="leading-relaxed">{localized.borderHandover}</dd>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-[124px_1fr] gap-x-2 gap-y-0.5 items-baseline">
                      <dt className="font-semibold text-[#0A1931]">
                        {copy.visaHealthTag}:
                      </dt>
                      <dd className="leading-relaxed">{localized.visaSummary}</dd>
                    </div>
                  </dl>

                  {/* Interactive Inclusions & Exclusions Brochure Disclosure */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      data-testid={`multi-country-brochure-toggle-${circuit.id}`}
                      aria-expanded={isExpanded}
                      onClick={() => handleToggleBrochure(circuit.id)}
                      className="w-full py-2 px-3 rounded-lg bg-[#FAF8F5] border border-slate-200 hover:border-slate-300 flex items-center justify-between gap-2 text-xs font-semibold text-[#0A1931] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1931]"
                    >
                      <span>
                        {isExpanded
                          ? copy.hideBrochureBtn
                          : copy.showBrochureBtn(
                              localized.inclusions.length,
                              localized.exclusions.length
                            )}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-[#8A6608] shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#8A6608] shrink-0" aria-hidden="true" />
                      )}
                    </button>

                    {isExpanded && (
                      <div
                        data-testid={`multi-country-brochure-panel-${circuit.id}`}
                        className="mt-3 p-4 rounded-xl bg-[#FAF8F5] border border-slate-200 space-y-4"
                      >
                        <div>
                          <h4 className="text-xs font-semibold text-[#15803D] tracking-wide mb-2">
                            {copy.inclusionsTitle}
                          </h4>
                          <ul className="space-y-1.5 text-xs text-slate-700">
                            {localized.inclusions.map((inc) => (
                              <li key={inc} className="flex items-start gap-2">
                                <Check
                                  className="w-3.5 h-3.5 text-[#15803D] mt-0.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="leading-relaxed">{inc}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-3 border-t border-slate-200/80">
                          <h4 className="text-xs font-semibold text-[#0A1931] tracking-wide mb-2">
                            {copy.exclusionsTitle}
                          </h4>
                          <ul className="space-y-1.5 text-xs text-slate-600">
                            {localized.exclusions.map((exc) => (
                              <li key={exc} className="flex items-start gap-2">
                                <Minus
                                  className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="leading-relaxed">{exc}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Mid-Range vs Luxury side-by-side budget comparison */}
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <p className="text-xs font-medium text-slate-500 mb-2.5">
                      {copy.tierCompareLabel}
                    </p>
                    <div
                      role="group"
                      aria-label={`${localized.theme} ${copy.tierCompareLabel}`}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                    >
                      {(['mid-range', 'luxury'] as const).map((tierKey) => {
                        const isSelected = activeTier === tierKey;
                        const tierInfo = copy.tiers[tierKey];
                        const tierPrice = getCircuitTierPriceUsd(circuit, tierKey);
                        return (
                          <button
                            key={tierKey}
                            type="button"
                            data-testid={`multi-country-tier-${circuit.id}-${tierKey}`}
                            aria-pressed={isSelected}
                            onClick={() => handleSelectTier(circuit.id, tierKey)}
                            className={`text-left p-3 rounded-xl border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1931] ${
                              isSelected
                                ? 'bg-[#0A1931] border-[#0A1931] text-white'
                                : 'bg-[#FAF8F5] border-slate-200 text-[#0A1931] hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span
                                className={`text-xs font-semibold ${
                                  isSelected ? 'text-[#FDE68A]' : 'text-[#8A6608]'
                                }`}
                              >
                                {tierInfo.label}
                              </span>
                              <span
                                data-testid={`multi-country-price-${circuit.id}-${tierKey}`}
                                className="font-mono text-sm sm:text-base font-semibold tabular-nums whitespace-nowrap"
                              >
                                {formatCurrency(tierPrice, currency)}
                              </span>
                            </div>
                            <p
                              className={`mt-1 text-xs leading-snug ${
                                isSelected ? 'text-slate-200' : 'text-slate-600'
                              }`}
                            >
                              {tierInfo.summary}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-slate-600">
                      {activeTierCopy.label} · {copy.fromLabel}
                    </span>
                    <div className="whitespace-nowrap">
                      <span
                        data-testid={`multi-country-price-${circuit.id}`}
                        className="font-mono text-lg font-semibold text-[#0A1931] tabular-nums"
                      >
                        {formatCurrency(activePriceUsd, currency)}
                      </span>
                      <span className="text-xs text-slate-500 ml-1">
                        {copy.perGuestLabel}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      data-testid={`multi-country-plan-${circuit.id}`}
                      onClick={() =>
                        onPlanMultiCountryRoute({
                          packageId: circuit.linkedPackageId,
                          bookingNote,
                        })
                      }
                      className="w-full px-4 py-2.5 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1931]"
                    >
                      <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{copy.planRouteBtn}</span>
                    </button>

                    <a
                      href={buildConciergeWhatsAppUrl(waMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full px-3.5 py-2.5 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#15803D] bg-white border border-slate-200 hover:border-[#15803D]/50 hover:bg-emerald-50/40 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{copy.askBenBtn}</span>
                    </a>
                  </div>

                  {onOpenBrochure && (
                    <button
                      type="button"
                      data-testid={`multi-country-pdf-${circuit.id}`}
                      onClick={() =>
                        onOpenBrochure({
                          target: {
                            kind: 'multi-country',
                            circuitId: circuit.id,
                          },
                          budgetTier: activeTier,
                        })
                      }
                      aria-label={t.brochure.buttonAria(localized.theme)}
                      className="w-full px-3.5 py-2 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0A1931] bg-[#FAF8F5] hover:bg-amber-50/70 border border-slate-200 hover:border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <FileText
                        className="w-3.5 h-3.5 text-[#8A6608] shrink-0"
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
      </div>
    </section>
  );
}
