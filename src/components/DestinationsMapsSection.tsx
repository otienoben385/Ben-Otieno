import { useCallback, useState, type FormEvent } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  type MapCameraChangedEvent,
  type MapCameraProps,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import {
  ArrowUpRight,
  Check,
  Clock,
  ExternalLink,
  MapPin,
  PlaneLanding,
} from 'lucide-react';
import {
  SAFARI_MAP_LOCATIONS,
  type SafariMapLocation,
} from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  EAST_AFRICA_AIRPORTS,
  SAMPLE_FLIGHT_NUMBERS,
  calculateHaversineKm,
  lookupFlightArrival,
  type AirportCode,
  type FlightArrivalResult,
} from '../utils/flightTracker';
import type { TemperatureUnit } from '../utils/weather';
import { ClimateForecastWidget } from './ClimateForecastWidget';
import {
  GOOGLE_MAP_ID,
  MAPS_API_KEY,
  useAdvancedMarkersCapability,
  type MapMarkerCapabilityState,
} from './SafariMapsProvider';

interface DestinationsMapsSectionProps {
  travelDate?: string;
  onSelectDestinationPackage: (packageId: string, destinationName: string) => void;
  onApplyFlightPickup?: (pickupSummary: string, recommendedPackageId: string) => void;
}

const HUB_MAP_ELEMENT_ID = 'safari-destinations-hub-map';

interface InteractivePinsProps {
  selectedLocation: SafariMapLocation;
  trackedFlight: FlightArrivalResult | null;
  markerCapability: MapMarkerCapabilityState;
  onSelectLocation: (loc: SafariMapLocation) => void;
  onInquireLocation: (loc: SafariMapLocation) => void;
}

function InteractiveSafariPins({
  selectedLocation,
  trackedFlight,
  markerCapability,
  onSelectLocation,
  onInquireLocation,
}: InteractivePinsProps) {
  const { t } = useI18n();
  const [markerRef, activeMarker] = useAdvancedMarkerRef();
  const [airportMarkerRef, airportMarker] = useAdvancedMarkerRef();
  const loadingStatus = useApiLoadingStatus();

  if (
    markerCapability !== 'ready' ||
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return null;
  }

  const localizedSelected = t.maps.items[selectedLocation.id];
  const selectedName = localizedSelected?.name ?? selectedLocation.name;

  return (
    <>
      {SAFARI_MAP_LOCATIONS.map((loc) => {
        const isSelected = loc.id === selectedLocation.id;
        const locName = t.maps.items[loc.id]?.name ?? loc.name;
        return (
          <AdvancedMarker
            key={loc.id}
            ref={isSelected ? markerRef : undefined}
            position={{ lat: loc.lat, lng: loc.lng }}
            title={locName}
            onClick={() => onSelectLocation(loc)}
          >
            <Pin
              background={isSelected ? '#D4AF37' : '#0A1931'}
              borderColor={isSelected ? '#0A1931' : '#D4AF37'}
              glyphColor={isSelected ? '#0A1931' : '#FFFFFF'}
              scale={isSelected ? 1.2 : 1.0}
            />
          </AdvancedMarker>
        );
      })}

      {trackedFlight && trackedFlight.isValid && (
        <AdvancedMarker
          ref={airportMarkerRef}
          position={{
            lat: trackedFlight.airport.lat,
            lng: trackedFlight.airport.lng,
          }}
          title={`${trackedFlight.flightNumber} · ${trackedFlight.airport.name}`}
        >
          <Pin
            background="#15803D"
            borderColor="#0A1931"
            glyphColor="#FFFFFF"
            scale={1.18}
          />
        </AdvancedMarker>
      )}

      {trackedFlight && trackedFlight.isValid && airportMarker && (
        <InfoWindow anchor={airportMarker} maxWidth={260}>
          <div className="p-1 text-[#0A1931] space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#15803D]">
              {t.maps.flightTracker.airportPinBadge} · {trackedFlight.flightNumber}
            </p>
            <h4 className="font-semibold text-sm">
              {trackedFlight.airport.code} — {trackedFlight.airport.name}
            </h4>
            <p className="text-xs text-slate-600">
              {trackedFlight.airline} · {trackedFlight.estimatedArrivalEat}
            </p>
            <p className="text-[11px] text-slate-600">
              {trackedFlight.airport.terminalMeetingPoint}
            </p>
          </div>
        </InfoWindow>
      )}

      {activeMarker && !trackedFlight && (
        <InfoWindow
          anchor={activeMarker}
          maxWidth={240}
          onCloseClick={() => {
            /* Keep marker highlighted while dismissing popup cleanly */
          }}
        >
          <div className="p-1 text-[#0A1931] space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8A6608]">
              {localizedSelected?.country ?? selectedLocation.country}
            </p>
            <h4 className="font-semibold text-sm">{selectedName}</h4>
            <p className="text-xs text-slate-600">
              {localizedSelected?.tagline ?? selectedLocation.tagline}
            </p>
            <button
              type="button"
              onClick={() => onInquireLocation(selectedLocation)}
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#0A1931] underline underline-offset-2 cursor-pointer"
            >
              <span>
                {t.maps.inquireAbout} {selectedName}
              </span>
            </button>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface DestinationsMapFallbackProps {
  selectedLocation: SafariMapLocation;
  selectedName: string;
  selectedTagline: string;
  selectedTravelNote: string;
  trackedFlight: FlightArrivalResult | null;
  showTilesFallbackBanner?: boolean;
}

function DestinationsMapFallback({
  selectedLocation,
  selectedName,
  selectedTagline,
  selectedTravelNote,
  trackedFlight,
  showTilesFallbackBanner = false,
}: DestinationsMapFallbackProps) {
  const { t } = useI18n();
  const copy = t.maps;

  return (
    <div className="flex flex-col flex-1">
      <div className="flex-1 min-h-[340px] p-8 flex flex-col items-center justify-center text-center bg-slate-100/70 space-y-4">
        <MapPin className="w-10 h-10 text-[#8A6608]" aria-hidden="true" />
        <div className="max-w-md space-y-2">
          <h3 className="font-display text-xl font-semibold text-[#0A1931]">
            {selectedName} ({selectedLocation.lat.toFixed(2)}°,{' '}
            {selectedLocation.lng.toFixed(2)}°)
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {selectedTagline}. {selectedTravelNote}.
          </p>
        </div>

        {trackedFlight && trackedFlight.isValid && (
          <div
            data-testid="fallback-airport-pickup-pin"
            className="w-full max-w-md p-3.5 rounded-xl bg-white border border-[#15803D]/40 text-left space-y-1"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#15803D]">
              {copy.flightTracker.airportPinBadge} · {trackedFlight.flightNumber}
            </p>
            <p className="text-xs font-semibold text-[#0A1931]">
              {trackedFlight.airport.code} — {trackedFlight.airport.name} (
              {trackedFlight.airport.lat.toFixed(3)}°,{' '}
              {trackedFlight.airport.lng.toFixed(3)}°)
            </p>
            <p className="text-xs text-slate-600">
              {trackedFlight.pickupWindowNote}
            </p>
          </div>
        )}

        <a
          href={selectedLocation.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors"
        >
          <span>
            {selectedName} — {copy.viewOnGoogleMaps}
          </span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      {showTilesFallbackBanner && (
        <div className="p-4 bg-amber-50 border-t border-amber-200 text-xs text-amber-950">
          {copy.tilesFallback}
        </div>
      )}
    </div>
  );
}

interface DestinationsMapCanvasProps {
  cameraProps: MapCameraProps;
  selectedLocation: SafariMapLocation;
  selectedName: string;
  selectedTagline: string;
  selectedTravelNote: string;
  trackedFlight: FlightArrivalResult | null;
  onCameraChanged: (ev: MapCameraChangedEvent) => void;
  onSelectLocation: (loc: SafariMapLocation) => void;
  onInquireLocation: (loc: SafariMapLocation) => void;
}

function DestinationsMapCanvas({
  cameraProps,
  selectedLocation,
  selectedName,
  selectedTagline,
  selectedTravelNote,
  trackedFlight,
  onCameraChanged,
  onSelectLocation,
  onInquireLocation,
}: DestinationsMapCanvasProps) {
  const status = useApiLoadingStatus();
  const markerCapability = useAdvancedMarkersCapability(HUB_MAP_ELEMENT_ID);

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE ||
    markerCapability === 'unavailable'
  ) {
    return (
      <DestinationsMapFallback
        selectedLocation={selectedLocation}
        selectedName={selectedName}
        selectedTagline={selectedTagline}
        selectedTravelNote={selectedTravelNote}
        trackedFlight={trackedFlight}
        showTilesFallbackBanner
      />
    );
  }

  return (
    <div className="relative w-full h-[360px] sm:h-[420px]">
      <GoogleMap
        {...cameraProps}
        id={HUB_MAP_ELEMENT_ID}
        mapId={GOOGLE_MAP_ID}
        onCameraChanged={onCameraChanged}
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <InteractiveSafariPins
          selectedLocation={selectedLocation}
          trackedFlight={trackedFlight}
          markerCapability={markerCapability}
          onSelectLocation={onSelectLocation}
          onInquireLocation={onInquireLocation}
        />
      </GoogleMap>
    </div>
  );
}

export function DestinationsMapsSection({
  travelDate,
  onSelectDestinationPackage,
  onApplyFlightPickup,
}: DestinationsMapsSectionProps) {
  const { t } = useI18n();
  const copy = t.maps;

  const [tempUnit, setTempUnit] = useState<TemperatureUnit>('C');
  const [selectedLocation, setSelectedLocation] = useState<SafariMapLocation>(
    SAFARI_MAP_LOCATIONS[0]
  );
  const [cameraProps, setCameraProps] = useState<MapCameraProps>({
    center: {
      lat: SAFARI_MAP_LOCATIONS[0].lat,
      lng: SAFARI_MAP_LOCATIONS[0].lng,
    },
    zoom: SAFARI_MAP_LOCATIONS[0].zoom,
  });

  // Flight Arrival Tracker state
  const [flightInput, setFlightInput] = useState('KQ101');
  const [airportOverride, setAirportOverride] = useState<AirportCode | ''>('');
  const [trackedFlight, setTrackedFlight] = useState<FlightArrivalResult | null>(
    null
  );
  const [flightError, setFlightError] = useState(false);
  const [pickupApplied, setPickupApplied] = useState(false);

  const handleSelectLocation = useCallback((loc: SafariMapLocation) => {
    setSelectedLocation(loc);
    setCameraProps({
      center: { lat: loc.lat, lng: loc.lng },
      zoom: loc.zoom,
    });
  }, []);

  const handleCameraChange = useCallback((ev: MapCameraChangedEvent) => {
    setCameraProps(ev.detail);
  }, []);

  const handleInquireLocation = useCallback(
    (loc: SafariMapLocation) => {
      const locName = copy.items[loc.id]?.name ?? loc.name;
      onSelectDestinationPackage(loc.recommendedPackageId, locName);
    },
    [copy.items, onSelectDestinationPackage]
  );

  const runFlightLookup = (rawCode: string, override?: AirportCode | '') => {
    const result = lookupFlightArrival(
      rawCode,
      override ? override : undefined
    );
    if (!result.isValid) {
      setFlightError(true);
      setTrackedFlight(null);
      return;
    }
    setFlightError(false);
    setPickupApplied(false);
    setTrackedFlight(result);
    setCameraProps({
      center: { lat: result.airport.lat, lng: result.airport.lng },
      zoom: 12,
    });
  };

  const handleFlightSubmit = (e: FormEvent) => {
    e.preventDefault();
    runFlightLookup(flightInput, airportOverride);
  };

  const selectedLocCopy = copy.items[selectedLocation.id];
  const selectedName = selectedLocCopy?.name ?? selectedLocation.name;
  const selectedTagline = selectedLocCopy?.tagline ?? selectedLocation.tagline;
  const selectedTravelNote =
    selectedLocCopy?.travelTimeNote ?? selectedLocation.travelTimeNote;

  const distanceToHubKm =
    trackedFlight && trackedFlight.isValid
      ? calculateHaversineKm(trackedFlight.airport, selectedLocation)
      : null;

  const handleApplyFlightToBooking = () => {
    if (!trackedFlight || !trackedFlight.isValid) return;
    const summary = `Airport Pickup: Flight ${trackedFlight.flightNumber} (${trackedFlight.airline}) arriving ${trackedFlight.airport.code} (${trackedFlight.airport.name}) — ${trackedFlight.estimatedArrivalEat}. Meeting Point: ${trackedFlight.airport.terminalMeetingPoint}.`;
    setPickupApplied(true);
    onApplyFlightPickup?.(summary, trackedFlight.airport.recommendedPackageId);
  };

  return (
    <section
      id="maps"
      className="scroll-mt-20 py-14 lg:py-16 bg-slate-50 border-b border-slate-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-slate-200 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
              {copy.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0A1931] text-balance">
              {copy.heading}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md">
            {copy.subtitle}
          </p>
        </div>

        {/* Flight Arrival Tracker & Airport Pickup Pin Locator */}
        <div
          data-testid="flight-arrival-tracker"
          className="mb-8 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#15803D] inline-flex items-center gap-1.5">
                <PlaneLanding className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.flightTracker.eyebrow}</span>
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0A1931]">
                {copy.flightTracker.heading}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                {copy.flightTracker.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-500 mr-1">
                {copy.flightTracker.sampleFlightsLabel}
              </span>
              {SAMPLE_FLIGHT_NUMBERS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  data-testid={`flight-sample-${sample}`}
                  onClick={() => {
                    setFlightInput(sample);
                    setAirportOverride('');
                    runFlightLookup(sample, '');
                  }}
                  className="px-2.5 py-1 text-[11px] font-mono font-semibold text-[#0A1931] bg-[#FAF8F5] hover:bg-amber-50 border border-slate-200 hover:border-[#D4AF37] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleFlightSubmit}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label
                htmlFor="flight-number-input"
                className="block text-xs font-semibold text-[#0A1931] mb-1"
              >
                {copy.flightTracker.flightNumberLabel}
              </label>
              <input
                id="flight-number-input"
                data-testid="flight-number-input"
                type="text"
                value={flightInput}
                onChange={(e) => setFlightInput(e.target.value)}
                placeholder={copy.flightTracker.flightNumberPlaceholder}
                className="w-full h-10 px-3 text-sm font-mono font-semibold text-[#0A1931] bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931] uppercase"
              />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="flight-airport-override"
                className="block text-xs font-semibold text-[#0A1931] mb-1"
              >
                {copy.flightTracker.airportOverrideLabel}
              </label>
              <select
                id="flight-airport-override"
                data-testid="flight-airport-override"
                value={airportOverride}
                onChange={(e) => {
                  const val = e.target.value as AirportCode | '';
                  setAirportOverride(val);
                  if (flightInput.trim()) {
                    runFlightLookup(flightInput, val);
                  }
                }}
                className="w-full h-10 px-3 text-xs sm:text-sm font-medium text-[#0A1931] bg-slate-50 border border-slate-200 rounded-lg cursor-pointer focus:outline-none focus:border-[#0A1931]"
              >
                <option value="">{copy.flightTracker.autoDetectOption}</option>
                {EAST_AFRICA_AIRPORTS.map((ap) => (
                  <option key={ap.code} value={ap.code}>
                    {ap.code} — {ap.name} ({ap.cityCountry})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                data-testid="flight-track-submit-btn"
                className="w-full h-10 px-4 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <PlaneLanding className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span>{copy.flightTracker.trackBtn}</span>
              </button>
            </div>
          </form>

          {flightError && (
            <p
              data-testid="flight-tracker-error"
              className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2"
            >
              {copy.flightTracker.invalidFlightMsg}
            </p>
          )}

          {trackedFlight && trackedFlight.isValid && (
            <div
              data-testid="flight-tracker-result"
              className="p-4 sm:p-5 rounded-xl bg-[#FAF8F5] border border-[#15803D]/40 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#15803D]">
                    {copy.flightTracker.airportPinBadge} · {trackedFlight.flightNumber}
                  </p>
                  <h4 className="font-display text-lg font-semibold text-[#0A1931] mt-0.5">
                    {trackedFlight.airport.code} — {trackedFlight.airport.name}
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {trackedFlight.airport.cityCountry} ·{' '}
                    <span className="font-mono">
                      {trackedFlight.airport.lat.toFixed(4)}°,{' '}
                      {trackedFlight.airport.lng.toFixed(4)}°
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="flight-apply-pickup-btn"
                    onClick={handleApplyFlightToBooking}
                    className={`px-3.5 py-2 inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      pickupApplied
                        ? 'bg-[#15803D] text-white'
                        : 'bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931]'
                    }`}
                  >
                    {pickupApplied ? (
                      <>
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{copy.flightTracker.appliedPickupBadge}</span>
                      </>
                    ) : (
                      <>
                        <span>{copy.flightTracker.applyPickupBtn}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </>
                    )}
                  </button>

                  <a
                    href={trackedFlight.airport.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0A1931] bg-white border border-slate-200 hover:border-slate-300 rounded-lg whitespace-nowrap"
                  >
                    <span>{copy.openGoogleMaps}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs pt-2 border-t border-slate-200/80">
                <div>
                  <dt className="text-slate-500">{copy.flightTracker.airlineLabel}</dt>
                  <dd className="font-semibold text-[#0A1931] mt-0.5">
                    {trackedFlight.airline}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">{copy.flightTracker.routeLabel}</dt>
                  <dd className="font-semibold text-[#0A1931] mt-0.5">
                    {trackedFlight.originRoute}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">{copy.flightTracker.etaLabel}</dt>
                  <dd className="font-semibold text-[#0A1931] mt-0.5 tabular-nums">
                    {trackedFlight.estimatedArrivalEat}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">
                    {copy.flightTracker.distanceToSelectedLabel}
                  </dt>
                  <dd className="font-mono font-semibold text-[#0A1931] mt-0.5 tabular-nums">
                    {distanceToHubKm ?? '—'} km → {selectedName}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2.5">
                <p>
                  <strong className="text-[#0A1931]">
                    {copy.flightTracker.meetingPointLabel}:
                  </strong>{' '}
                  {trackedFlight.airport.terminalMeetingPoint}
                </p>
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#8A6608] tabular-nums whitespace-nowrap">
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {copy.flightTracker.pickupBufferLabel}: {trackedFlight.bufferMinutesRecommended} min
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Destination Route Selector */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {SAFARI_MAP_LOCATIONS.map((loc) => {
              const isSelected = loc.id === selectedLocation.id;
              const locCopy = copy.items[loc.id];
              const locName = locCopy?.name ?? loc.name;
              const locCountry = locCopy?.country ?? loc.country;
              const locTagline = locCopy?.tagline ?? loc.tagline;
              const locTravel = locCopy?.travelTimeNote ?? loc.travelTimeNote;

              return (
                <div
                  key={loc.id}
                  className={`p-4 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-white border-[#0A1931] shadow-xs'
                      : 'bg-white/75 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectLocation(loc)}
                      aria-pressed={isSelected}
                      className="text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#8A6608]">
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{locCountry}</span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-[#0A1931] mt-0.5">
                        {locName}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {locTagline} · {locTravel}
                      </p>
                    </button>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => handleInquireLocation(loc)}
                      className="inline-flex items-center gap-1 font-semibold text-[#0A1931] hover:text-[#8A6608] transition-colors cursor-pointer"
                    >
                      <span>{copy.planRouteHere}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <a
                      href={loc.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-[#0A1931] transition-colors"
                    >
                      <span>{copy.openGoogleMaps}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Google Map Canvas + Docked Regional Weather Widget */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
              {MAPS_API_KEY ? (
                <DestinationsMapCanvas
                  cameraProps={cameraProps}
                  selectedLocation={selectedLocation}
                  selectedName={selectedName}
                  selectedTagline={selectedTagline}
                  selectedTravelNote={selectedTravelNote}
                  trackedFlight={trackedFlight}
                  onCameraChanged={handleCameraChange}
                  onSelectLocation={handleSelectLocation}
                  onInquireLocation={handleInquireLocation}
                />
              ) : (
                <DestinationsMapFallback
                  selectedLocation={selectedLocation}
                  selectedName={selectedName}
                  selectedTagline={selectedTagline}
                  selectedTravelNote={selectedTravelNote}
                  trackedFlight={trackedFlight}
                />
              )}
            </div>

            <ClimateForecastWidget
              destinationId={selectedLocation.id}
              destinationName={selectedName}
              travelDate={travelDate}
              unit={tempUnit}
              onChangeUnit={setTempUnit}
              variant="compact"
              testIdPrefix="maps-climate"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
