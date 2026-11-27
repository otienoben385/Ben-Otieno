import { useState } from 'react';
import { ArrowUpRight, CloudSun } from 'lucide-react';
import {
  DESTINATIONS,
  type DestinationCategory,
} from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  filterDestinations,
  formatCurrency,
  type CurrencyCode,
} from '../utils/travelLogic';
import {
  formatTemp,
  getClimateForecast,
  type TemperatureUnit,
} from '../utils/weather';
import {
  getCircuitById,
  resolveRouteSelectionForDestination,
  type RouteCircuitId,
} from '../utils/destinationRoutes';
import { ClimateForecastWidget } from './ClimateForecastWidget';
import { DestinationRouteMap } from './DestinationRouteMap';

interface DestinationsGallerySectionProps {
  currency: CurrencyCode;
  travelDate?: string;
  initialDestinationId?: string;
  onSelectDestinationPackage: (
    packageId: string,
    destinationName: string,
    customBookingNote?: string
  ) => void;
}

export function DestinationsGallerySection({
  currency,
  travelDate,
  initialDestinationId,
  onSelectDestinationPackage,
}: DestinationsGallerySectionProps) {
  const { t } = useI18n();
  const copy = t.destinations;
  const resolvedInitialDestId =
    initialDestinationId &&
    DESTINATIONS.some((dest) => dest.id === initialDestinationId)
      ? initialDestinationId
      : DESTINATIONS[0].id;
  const initialRouteSelection = resolveRouteSelectionForDestination(
    resolvedInitialDestId
  );
  const [activeTab, setActiveTab] = useState<DestinationCategory | 'All'>('All');
  const [selectedDestId, setSelectedDestId] = useState<string>(resolvedInitialDestId);
  const [selectedCircuitId, setSelectedCircuitId] = useState<RouteCircuitId>(
    initialRouteSelection.circuitId
  );
  const [selectedLegId, setSelectedLegId] = useState<string>(
    initialRouteSelection.legId
  );
  const [tempUnit, setTempUnit] = useState<TemperatureUnit>('C');

  const visibleDestinations = filterDestinations(DESTINATIONS, activeTab);
  const activeDestination =
    visibleDestinations.find((d) => d.id === selectedDestId) ??
    visibleDestinations[0] ??
    DESTINATIONS[0];
  const activeDestName =
    copy.items[activeDestination.id]?.name ?? activeDestination.name;

  const handleSelectDestinationCard = (destId: string) => {
    setSelectedDestId(destId);
    const currentCircuit = getCircuitById(selectedCircuitId);
    const matchingLegInCurrent = currentCircuit.legs.find(
      (leg) => leg.destinationId === destId
    );
    if (matchingLegInCurrent) {
      setSelectedLegId(matchingLegInCurrent.id);
      return;
    }
    const resolved = resolveRouteSelectionForDestination(destId);
    setSelectedCircuitId(resolved.circuitId);
    setSelectedLegId(resolved.legId);
  };

  const handleSelectCircuit = (circuitId: RouteCircuitId) => {
    setSelectedCircuitId(circuitId);
    const nextCircuit = getCircuitById(circuitId);
    const firstLeg = nextCircuit.legs[0];
    setSelectedLegId(firstLeg.id);
    if (firstLeg.destinationId) {
      setSelectedDestId(firstLeg.destinationId);
    }
  };

  const handleSelectLeg = (legId: string) => {
    setSelectedLegId(legId);
    const circuit = getCircuitById(selectedCircuitId);
    const leg = circuit.legs.find((item) => item.id === legId);
    if (leg?.destinationId) {
      setSelectedDestId(leg.destinationId);
    }
  };

  const destinationTabs: Array<{
    value: DestinationCategory | 'All';
    label: string;
  }> = [
    { value: 'All', label: copy.tabs.all },
    { value: 'Bush & Wildlife', label: copy.tabs.bush },
    { value: 'Coast & Marine', label: copy.tabs.coast },
  ];

  return (
    <section
      id="destinations"
      className="scroll-mt-20 py-14 lg:py-20 bg-white border-y border-slate-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-16">
        {/* Destinations Directory + Dynamic Regional Weather Forecast */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
                {copy.eyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0A1931] text-balance">
                {copy.heading}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-600">
                {copy.climateHint}
              </p>
            </div>

            <div
              role="tablist"
              aria-label={copy.heading}
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start md:self-auto"
            >
              {destinationTabs.map((tab) => {
                const isActive = activeTab === tab.value;
                return (
                  <button
                    key={tab.value}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveTab(tab.value);
                      const nextList = filterDestinations(DESTINATIONS, tab.value);
                      if (
                        nextList.length > 0 &&
                        !nextList.some((d) => d.id === selectedDestId)
                      ) {
                        setSelectedDestId(nextList[0].id);
                      }
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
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
          </div>

          <div
            data-testid="destinations-grid"
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {visibleDestinations.map((dest) => {
              const locDest = copy.items[dest.id];
              const destName = locDest?.name ?? dest.name;
              const destCategory = locDest?.categoryLabel ?? dest.category;
              const destHighlight = locDest?.highlight ?? dest.highlight;
              const destDesc = locDest?.description ?? dest.description;
              const isSelected = activeDestination.id === dest.id;
              const destForecast = getClimateForecast(dest.id, travelDate);

              return (
                <div
                  key={dest.id}
                  data-testid={`destination-card-${dest.id}`}
                  className={`flex flex-col justify-between p-5 border rounded-xl transition-colors ${
                    isSelected
                      ? 'bg-white border-[#0A1931] ring-1 ring-[#0A1931]/15 shadow-xs'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span>{destCategory}</span>
                      <span
                        data-testid={`dest-price-${dest.id}`}
                        className="font-mono font-medium text-[#0A1931] tabular-nums"
                      >
                        {copy.fromLabel} {formatCurrency(dest.startingPriceUsd, currency)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectDestinationCard(dest.id)}
                      aria-pressed={isSelected}
                      aria-label={`${copy.selectClimateAria} ${destName}`}
                      className="text-left w-full cursor-pointer group"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-[#0A1931] group-hover:text-[#8A6608] transition-colors mb-1">
                          {destName}
                        </h3>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#8A6608] tabular-nums shrink-0">
                          <CloudSun className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{formatTemp(destForecast.currentTempC, tempUnit)}</span>
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#8A6608] mb-2">
                        {destHighlight}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed mb-4">
                        {destDesc}
                      </p>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onSelectDestinationPackage(dest.recommendedPackageId, destName)
                    }
                    aria-label={`${copy.inquirePrefix} ${destName}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1931] hover:text-[#8A6608] transition-colors cursor-pointer self-start"
                  >
                    <span>
                      {copy.inquirePrefix} {destName}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-8">
            <ClimateForecastWidget
              destinationId={activeDestination.id}
              destinationName={activeDestName}
              travelDate={travelDate}
              unit={tempUnit}
              onChangeUnit={setTempUnit}
              variant="full"
              testIdPrefix="destinations-climate"
            />
          </div>

          <div className="mt-10">
            <DestinationRouteMap
              selectedCircuitId={selectedCircuitId}
              selectedLegId={selectedLegId}
              onSelectCircuit={handleSelectCircuit}
              onSelectLeg={handleSelectLeg}
              onBookFromLeg={({ packageId, destinationName, bookingNote }) =>
                onSelectDestinationPackage(packageId, destinationName, bookingNote)
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}
