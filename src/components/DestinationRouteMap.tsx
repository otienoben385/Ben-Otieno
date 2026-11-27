/// <reference types="google.maps" />
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  ExternalLink,
  Maximize2,
  Navigation,
  Plane,
  Route as RouteIcon,
  ShieldCheck,
  Ship,
  Truck,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  DESTINATION_CIRCUITS,
  buildGoogleMapsDirectionsUrl,
  buildGreatCircleArcPath,
  buildLegBookingNote,
  computeCircuitSummary,
  formatDistanceKm,
  formatDurationMinutes,
  getCircuitById,
  isOverlandRoadLeg,
  isRoutesQuotaError,
  projectLatLngToSvg,
  type DestinationCircuit,
  type DestinationRouteLeg,
  type LatLngPoint,
  type LegTravelMode,
  type LiveLegMetrics,
  type RouteCircuitId,
} from '../utils/destinationRoutes';
import {
  GOOGLE_MAP_ID,
  MAPS_API_KEY,
  useAdvancedMarkersCapability,
  type MapMarkerCapabilityState,
} from './SafariMapsProvider';

const ROUTE_MAP_ELEMENT_ID = 'safari-route-circuit-map';

interface DestinationRouteMapProps {
  selectedCircuitId: RouteCircuitId;
  selectedLegId: string;
  onSelectCircuit: (circuitId: RouteCircuitId) => void;
  onSelectLeg: (legId: string) => void;
  onBookFromLeg: (params: {
    packageId: string;
    destinationName: string;
    bookingNote: string;
  }) => void;
}

function LegModeIcon({ mode, className }: { mode: LegTravelMode; className?: string }) {
  if (mode === 'flight') {
    return <Plane className={className} aria-hidden="true" />;
  }
  if (mode === 'marine-transfer') {
    return <Ship className={className} aria-hidden="true" />;
  }
  if (mode === 'border-drive') {
    return <ShieldCheck className={className} aria-hidden="true" />;
  }
  return <Truck className={className} aria-hidden="true" />;
}

interface GoogleCircuitLayerProps {
  circuit: DestinationCircuit;
  selectedLeg: DestinationRouteLeg;
  fitNonce: number;
  fitScope: 'circuit' | 'leg';
  markerCapability: MapMarkerCapabilityState;
  liveMetricsByLegId: Record<string, LiveLegMetrics>;
  onSelectLeg: (legId: string) => void;
}

function GoogleCircuitLayer({
  circuit,
  selectedLeg,
  fitNonce,
  fitScope,
  markerCapability,
  liveMetricsByLegId,
  onSelectLeg,
}: GoogleCircuitLayerProps) {
  const { t } = useI18n();
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const coreLib = useMapsLibrary('core');
  const loadingStatus = useApiLoadingStatus();
  const [markerRef, activeMarker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState<boolean>(false);
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const onSelectLegRef = useRef(onSelectLeg);
  onSelectLegRef.current = onSelectLeg;

  useEffect(() => {
    setInfoOpen(false);
  }, [circuit.id]);

  // Render clickable per-leg Polylines (with wider hit targets) and clean up properly
  useEffect(() => {
    if (
      !map ||
      !mapsLib ||
      loadingStatus === APILoadingStatus.FAILED ||
      loadingStatus === APILoadingStatus.AUTH_FAILURE
    ) {
      return;
    }

    polylinesRef.current.forEach((poly) => poly.setMap(null));
    polylinesRef.current = [];

    const created: google.maps.Polyline[] = [];

    for (const leg of circuit.legs) {
      const isSelected = leg.id === selectedLeg.id;
      const live = liveMetricsByLegId[leg.id];
      const path =
        live?.path && live.path.length >= 2
          ? live.path
          : buildGreatCircleArcPath(
              leg.fromCoords,
              leg.toCoords,
              18,
              isOverlandRoadLeg(leg.mode) ? 0.04 : 0.1
            );

      const isAirOrMarine = !isOverlandRoadLeg(leg.mode);

      if (isSelected && !isAirOrMarine) {
        const casing = new mapsLib.Polyline({
          path,
          geodesic: true,
          strokeColor: '#0A1931',
          strokeOpacity: 0.92,
          strokeWeight: 8,
          zIndex: 9,
          clickable: false,
          map,
        });
        created.push(casing);
      }

      const visibleLine = new mapsLib.Polyline({
        path,
        geodesic: true,
        strokeColor: isSelected
          ? '#D4AF37'
          : isAirOrMarine
            ? '#0369A1'
            : '#0A1931',
        strokeOpacity: isAirOrMarine ? 0 : isSelected ? 1 : 0.6,
        strokeWeight: isSelected ? 4.5 : 3.5,
        zIndex: isSelected ? 10 : 2,
        clickable: false,
        icons: isAirOrMarine
          ? [
              {
                icon: {
                  path: 'M 0,-1 0,1',
                  strokeOpacity: isSelected ? 1 : 0.85,
                  strokeColor: isSelected ? '#B45309' : '#0369A1',
                  scale: isSelected ? 3.5 : 2.8,
                },
                offset: '0',
                repeat: '12px',
              },
            ]
          : undefined,
        map,
      });
      created.push(visibleLine);

      // Wide clickable hit-target polyline so clicking any route segment is effortless
      const hitTarget = new mapsLib.Polyline({
        path,
        geodesic: true,
        strokeColor: '#0A1931',
        strokeOpacity: 0.01,
        strokeWeight: 20,
        zIndex: isSelected ? 12 : 5,
        clickable: true,
        map,
      });

      hitTarget.addListener('click', () => {
        onSelectLegRef.current(leg.id);
        setInfoOpen(true);
      });
      hitTarget.addListener('mouseover', () => {
        if (!isAirOrMarine) {
          visibleLine.setOptions({
            strokeOpacity: 1,
            strokeWeight: isSelected ? 5.5 : 4.8,
          });
        }
      });
      hitTarget.addListener('mouseout', () => {
        if (!isAirOrMarine) {
          visibleLine.setOptions({
            strokeOpacity: isSelected ? 1 : 0.6,
            strokeWeight: isSelected ? 4.5 : 3.5,
          });
        }
      });

      created.push(hitTarget);
    }

    polylinesRef.current = created;

    return () => {
      created.forEach((poly) => poly.setMap(null));
    };
  }, [circuit.legs, liveMetricsByLegId, loadingStatus, map, mapsLib, selectedLeg.id]);

  // Fit bounds when circuit changes, full circuit reset is clicked, or leg is selected
  useEffect(() => {
    if (!map || !coreLib) return;
    const bounds = new coreLib.LatLngBounds();

    if (fitScope === 'leg') {
      const livePath = liveMetricsByLegId[selectedLeg.id]?.path;
      if (livePath && livePath.length >= 2) {
        livePath.forEach((pt) => bounds.extend(pt));
      } else {
        bounds.extend(selectedLeg.fromCoords);
        bounds.extend(selectedLeg.toCoords);
      }
      map.fitBounds(bounds, { top: 56, right: 64, bottom: 56, left: 56 });
    } else {
      circuit.stops.forEach((stop) =>
        bounds.extend({ lat: stop.lat, lng: stop.lng })
      );
      map.fitBounds(bounds, { top: 48, right: 48, bottom: 48, left: 48 });
    }
  }, [circuit, coreLib, fitNonce, fitScope, liveMetricsByLegId, map, selectedLeg]);

  if (
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return null;
  }

  const routeCopy = t.destinations.routeMap;
  const activeMetrics = liveMetricsByLegId[selectedLeg.id];
  const distanceLabel =
    activeMetrics?.distanceMeters && activeMetrics.distanceMeters > 0
      ? formatDistanceKm(activeMetrics.distanceMeters, 'meters')
      : formatDistanceKm(selectedLeg.estimatedDistanceKm, 'km');
  const durationLabel =
    activeMetrics?.durationMillis && activeMetrics.durationMillis > 0
      ? formatDurationMinutes(activeMetrics.durationMillis, 'millis')
      : formatDurationMinutes(selectedLeg.estimatedDurationMinutes, 'minutes');

  return (
    <>
      {markerCapability === 'ready' &&
        circuit.stops.map((stop, idx) => {
        const isLegDestination = stop.id === selectedLeg.toStopId;
        const isLegOrigin = stop.id === selectedLeg.fromStopId;
        const isHighlighted = isLegDestination || isLegOrigin;

        return (
          <AdvancedMarker
            key={stop.id}
            ref={isLegDestination ? markerRef : undefined}
            position={{ lat: stop.lat, lng: stop.lng }}
            title={stop.name}
            onClick={() => {
              const targetLeg =
                circuit.legs.find((leg) => leg.toStopId === stop.id) ??
                circuit.legs.find((leg) => leg.fromStopId === stop.id) ??
                circuit.legs[0];
              onSelectLeg(targetLeg.id);
              setInfoOpen(true);
            }}
          >
            <Pin
              background={
                isLegDestination
                  ? '#D4AF37'
                  : isLegOrigin
                    ? '#1E3A5F'
                    : '#0A1931'
              }
              borderColor={isHighlighted ? '#0A1931' : '#D4AF37'}
              glyphColor={isLegDestination ? '#0A1931' : '#FFFFFF'}
              glyphText={String(idx + 1)}
              scale={isLegDestination ? 1.2 : isLegOrigin ? 1.1 : 0.95}
            />
          </AdvancedMarker>
        );
      })}

      {markerCapability === 'ready' && activeMarker && infoOpen && (
        <InfoWindow
          anchor={activeMarker}
          maxWidth={250}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#0A1931] space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8A6608]">
              {routeCopy.legPrefix(selectedLeg.index + 1)} ·{' '}
              {routeCopy.modes[selectedLeg.mode]}
            </p>
            <h4 className="font-semibold text-sm">
              {selectedLeg.fromName} → {selectedLeg.toName}
            </h4>
            <p className="text-xs font-mono text-slate-700 tabular-nums">
              {distanceLabel} · {durationLabel}
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface InteractiveVectorFallbackProps {
  circuit: DestinationCircuit;
  selectedLeg: DestinationRouteLeg;
  onSelectLeg: (legId: string) => void;
}

function InteractiveVectorRouteFallback({
  circuit,
  selectedLeg,
  onSelectLeg,
}: InteractiveVectorFallbackProps) {
  const { t } = useI18n();
  const routeCopy = t.destinations.routeMap;

  const width = 680;
  const height = 400;
  const projectedStops = useMemo(
    () => projectLatLngToSvg(circuit.stops, width, height, 52),
    [circuit.stops]
  );

  const stopPointById = useMemo(() => {
    const lookup: Record<string, { x: number; y: number }> = {};
    circuit.stops.forEach((stop, index) => {
      lookup[stop.id] = projectedStops[index];
    });
    return lookup;
  }, [circuit.stops, projectedStops]);

  return (
    <div
      data-testid="vector-route-fallback"
      className="relative w-full h-[380px] sm:h-[460px] bg-[#FAF8F5] flex flex-col justify-between overflow-hidden"
    >
      <div className="px-4 py-2.5 bg-amber-50/90 border-b border-amber-200/80 flex items-center justify-between gap-2 text-xs text-amber-950">
        <span className="font-medium">{routeCopy.vectorMapTitle}</span>
        <span className="text-[11px] text-amber-900 hidden sm:inline">
          {routeCopy.clickLegHint}
        </span>
      </div>

      <div className="relative flex-1 w-full min-h-0">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={routeCopy.vectorMapTitle}
          className="w-full h-full select-none"
        >
          {/* Topographic Graticule Grid */}
          <defs>
            <pattern
              id="eastAfricaGrid"
              width="48"
              height="48"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect width={width} height={height} fill="url(#eastAfricaGrid)" />

          {/* Subtle Indian Ocean coastal shading on eastern margin */}
          <path
            d={`M ${width * 0.72} 0 Q ${width * 0.64} ${height * 0.45}, ${width * 0.69} ${height} L ${width} ${height} L ${width} 0 Z`}
            fill="#E0F2FE"
            opacity="0.45"
          />
          <text
            x={width * 0.85}
            y={height * 0.78}
            fill="#0369A1"
            opacity="0.55"
            fontSize="11"
            fontWeight="600"
            letterSpacing="2"
            textAnchor="middle"
          >
            INDIAN OCEAN
          </text>

          {/* Clickable Leg Route Paths */}
          {circuit.legs.map((leg) => {
            const p1 = stopPointById[leg.fromStopId];
            const p2 = stopPointById[leg.toStopId];
            if (!p1 || !p2) return null;

            const isSelected = leg.id === selectedLeg.id;
            const isAirOrMarine = !isOverlandRoadLeg(leg.mode);
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const bend = isAirOrMarine ? 0.18 : 0.08;
            const cx = mx - dy * bend;
            const cy = my + dx * bend;
            const pathD = `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;

            return (
              <g
                key={leg.id}
                role="button"
                tabIndex={0}
                aria-label={`${routeCopy.legPrefix(leg.index + 1)}: ${leg.fromName} to ${leg.toName}`}
                onClick={() => onSelectLeg(leg.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectLeg(leg.id);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                {/* Wide clickable hit area */}
                <path d={pathD} fill="none" stroke="transparent" strokeWidth="22" />
                {isSelected && !isAirOrMarine && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#0A1931"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                )}
                <path
                  d={pathD}
                  fill="none"
                  stroke={
                    isSelected
                      ? '#D4AF37'
                      : isAirOrMarine
                        ? '#0369A1'
                        : '#0A1931'
                  }
                  strokeOpacity={isSelected ? 1 : 0.55}
                  strokeWidth={isSelected ? 4.5 : 3}
                  strokeDasharray={isAirOrMarine ? '7 6' : undefined}
                  strokeLinecap="round"
                />
                {/* Midpoint leg badge */}
                <circle
                  cx={(p1.x + 2 * cx + p2.x) / 4}
                  cy={(p1.y + 2 * cy + p2.y) / 4}
                  r={isSelected ? 11 : 9}
                  fill={isSelected ? '#D4AF37' : '#FFFFFF'}
                  stroke="#0A1931"
                  strokeWidth="1.5"
                />
                <text
                  x={(p1.x + 2 * cx + p2.x) / 4}
                  y={(p1.y + 2 * cy + p2.y) / 4 + 3.5}
                  fontSize="10"
                  fontWeight="700"
                  fill="#0A1931"
                  textAnchor="middle"
                >
                  {leg.index + 1}
                </text>
              </g>
            );
          })}

          {/* Stop Waypoint Nodes */}
          {circuit.stops.map((stop, idx) => {
            const pt = stopPointById[stop.id];
            if (!pt) return null;
            const isLegDest = stop.id === selectedLeg.toStopId;
            const isLegOrigin = stop.id === selectedLeg.fromStopId;
            const isHighlighted = isLegDest || isLegOrigin;
            const labelAbove = pt.y > 68;

            return (
              <g
                key={stop.id}
                onClick={() => {
                  const targetLeg =
                    circuit.legs.find((leg) => leg.toStopId === stop.id) ??
                    circuit.legs.find((leg) => leg.fromStopId === stop.id) ??
                    circuit.legs[0];
                  onSelectLeg(targetLeg.id);
                }}
                className="cursor-pointer"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isLegDest ? 9 : 7}
                  fill={
                    isLegDest
                      ? '#D4AF37'
                      : isLegOrigin
                        ? '#1E3A5F'
                        : '#0A1931'
                  }
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text
                  x={pt.x}
                  y={labelAbove ? pt.y - 14 : pt.y + 20}
                  fontSize="11"
                  fontWeight={isHighlighted ? '700' : '600'}
                  fill="#0A1931"
                  textAnchor="middle"
                >
                  {idx + 1}. {stop.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="px-4 py-2 bg-white border-t border-slate-200 text-[11px] text-slate-600 flex items-center justify-between gap-2">
        <span>{routeCopy.tilesFallbackNotice}</span>
      </div>
    </div>
  );
}

function LiveRoadRouteButton({
  selectedLeg,
  computingRoute,
  alreadyResolved,
  onComputingChange,
  onLegMetricsResolved,
}: {
  selectedLeg: DestinationRouteLeg;
  computingRoute: boolean;
  alreadyResolved: boolean;
  onComputingChange: (computing: boolean) => void;
  onLegMetricsResolved: (legId: string, metrics: LiveLegMetrics) => void;
}) {
  const { t } = useI18n();
  const routeCopy = t.destinations.routeMap;
  const routesLib = useMapsLibrary('routes');
  const loadingStatus = useApiLoadingStatus();
  const markerCapability = useAdvancedMarkersCapability(ROUTE_MAP_ELEMENT_ID);

  if (
    !isOverlandRoadLeg(selectedLeg.mode) ||
    alreadyResolved ||
    !routesLib ||
    loadingStatus !== APILoadingStatus.LOADED ||
    markerCapability === 'unavailable'
  ) {
    return null;
  }

  const handleComputeSelectedLeg = async () => {
    if (computingRoute) return;
    onComputingChange(true);
    try {
      const response = await routesLib.Route.computeRoutes({
        origin: selectedLeg.fromCoords,
        destination: selectedLeg.toCoords,
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis', 'legs'],
      });
      const primaryRoute = response.routes?.[0];
      const routeLeg = primaryRoute?.legs?.[0];
      const rawPath = routeLeg?.path ?? primaryRoute?.path ?? [];
      const normalizedPath: LatLngPoint[] = rawPath.map(
        (pt: google.maps.LatLngAltitude | google.maps.LatLngLiteral) => ({
          lat: typeof pt.lat === 'number' ? pt.lat : Number(pt.lat),
          lng: typeof pt.lng === 'number' ? pt.lng : Number(pt.lng),
        })
      );

      if (normalizedPath.length >= 2) {
        onLegMetricsResolved(selectedLeg.id, {
          distanceMeters:
            routeLeg?.distanceMeters ?? primaryRoute?.distanceMeters,
          durationMillis:
            routeLeg?.durationMillis ?? primaryRoute?.durationMillis ?? undefined,
          path: normalizedPath,
          source: 'google-routes-api',
        });
      } else {
        onLegMetricsResolved(selectedLeg.id, {
          path: buildGreatCircleArcPath(
            selectedLeg.fromCoords,
            selectedLeg.toCoords,
            16,
            0.04
          ),
          source: 'fallback-geometry',
        });
      }
    } catch (err) {
      if (isRoutesQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      onLegMetricsResolved(selectedLeg.id, {
        path: buildGreatCircleArcPath(
          selectedLeg.fromCoords,
          selectedLeg.toCoords,
          16,
          0.04
        ),
        source: 'fallback-geometry',
      });
    } finally {
      onComputingChange(false);
    }
  };

  return (
    <button
      type="button"
      data-testid="compute-live-route-btn"
      disabled={computingRoute}
      onClick={handleComputeSelectedLeg}
      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#0A1931] bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-md transition-colors cursor-pointer disabled:opacity-60"
    >
      <RouteIcon className="w-3 h-3 text-[#8A6608]" aria-hidden="true" />
      <span>{routeCopy.computeLiveRouteBtn}</span>
    </button>
  );
}

function LiveOrFallbackCanvas({
  circuit,
  selectedLeg,
  fitNonce,
  fitScope,
  liveMetricsByLegId,
  onSelectLeg,
}: {
  circuit: DestinationCircuit;
  selectedLeg: DestinationRouteLeg;
  fitNonce: number;
  fitScope: 'circuit' | 'leg';
  liveMetricsByLegId: Record<string, LiveLegMetrics>;
  onSelectLeg: (legId: string) => void;
}) {
  const status = useApiLoadingStatus();
  const markerCapability = useAdvancedMarkersCapability(ROUTE_MAP_ELEMENT_ID);

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE ||
    markerCapability === 'unavailable'
  ) {
    return (
      <InteractiveVectorRouteFallback
        circuit={circuit}
        selectedLeg={selectedLeg}
        onSelectLeg={onSelectLeg}
      />
    );
  }

  return (
    <div className="relative w-full h-[380px] sm:h-[460px]">
      <GoogleMap
        id={ROUTE_MAP_ELEMENT_ID}
        defaultCenter={{ lat: -2.6, lng: 36.8 }}
        defaultZoom={6}
        mapId={GOOGLE_MAP_ID}
        gestureHandling="cooperative"
        streetViewControl={false}
        rotateControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <GoogleCircuitLayer
          circuit={circuit}
          selectedLeg={selectedLeg}
          fitNonce={fitNonce}
          fitScope={fitScope}
          markerCapability={markerCapability}
          liveMetricsByLegId={liveMetricsByLegId}
          onSelectLeg={onSelectLeg}
        />
      </GoogleMap>
    </div>
  );
}

export function DestinationRouteMap({
  selectedCircuitId,
  selectedLegId,
  onSelectCircuit,
  onSelectLeg,
  onBookFromLeg,
}: DestinationRouteMapProps) {
  const { t } = useI18n();
  const routeCopy = t.destinations.routeMap;

  const circuit = useMemo(
    () => getCircuitById(selectedCircuitId),
    [selectedCircuitId]
  );

  const selectedLeg = useMemo(
    () =>
      circuit.legs.find((leg) => leg.id === selectedLegId) ?? circuit.legs[0],
    [circuit.legs, selectedLegId]
  );

  const [liveMetricsByLegId, setLiveMetricsByLegId] = useState<
    Record<string, LiveLegMetrics>
  >({});
  const [computingRoute, setComputingRoute] = useState<boolean>(false);
  const [fitScope, setFitScope] = useState<'circuit' | 'leg'>('circuit');
  const [fitNonce, setFitNonce] = useState<number>(0);

  const handleLegMetricsResolved = useCallback(
    (legId: string, metrics: LiveLegMetrics) => {
      setLiveMetricsByLegId((prev) => ({ ...prev, [legId]: metrics }));
    },
    []
  );

  const handleSelectLeg = useCallback(
    (legId: string) => {
      onSelectLeg(legId);
      setFitScope('leg');
      setFitNonce((n) => n + 1);
    },
    [onSelectLeg]
  );

  const handleSelectCircuit = useCallback(
    (circuitId: RouteCircuitId) => {
      onSelectCircuit(circuitId);
      setFitScope('circuit');
      setFitNonce((n) => n + 1);
    },
    [onSelectCircuit]
  );

  const handleFitFullCircuit = useCallback(() => {
    setFitScope('circuit');
    setFitNonce((n) => n + 1);
  }, []);

  const summary = useMemo(
    () => computeCircuitSummary(circuit, liveMetricsByLegId),
    [circuit, liveMetricsByLegId]
  );

  const activeLegMetrics = liveMetricsByLegId[selectedLeg.id];
  const activeDistanceLabel =
    activeLegMetrics?.distanceMeters && activeLegMetrics.distanceMeters > 0
      ? formatDistanceKm(activeLegMetrics.distanceMeters, 'meters')
      : formatDistanceKm(selectedLeg.estimatedDistanceKm, 'km');
  const activeDurationLabel =
    activeLegMetrics?.durationMillis && activeLegMetrics.durationMillis > 0
      ? formatDurationMinutes(activeLegMetrics.durationMillis, 'millis')
      : formatDurationMinutes(selectedLeg.estimatedDurationMinutes, 'minutes');
  const activeLegCopy = routeCopy.legs[selectedLeg.id];
  const circuitCopy = routeCopy.circuits[circuit.id];
  const activeModeLabel = routeCopy.modes[selectedLeg.mode];
  const isLiveRoutesActive = activeLegMetrics?.source === 'google-routes-api';

  const directionsUrl = buildGoogleMapsDirectionsUrl(
    selectedLeg.fromCoords,
    selectedLeg.toCoords,
    selectedLeg.mode
  );

  return (
    <div
      data-testid="destinations-route-map-explorer"
      className="bg-[#FAF8F5] border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6"
    >
      {/* Header & Circuit Selector Tabs */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5 pb-6 border-b border-slate-200">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
            <RouteIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{routeCopy.eyebrow}</span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0A1931] text-balance">
            {routeCopy.heading}
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
            {routeCopy.subtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={routeCopy.circuitTabsAria}
          className="flex flex-wrap xl:flex-nowrap items-center gap-1.5 p-1 bg-white rounded-xl border border-slate-200 self-start xl:self-auto shrink-0"
        >
          {DESTINATION_CIRCUITS.map((item) => {
            const isSelected = item.id === circuit.id;
            const itemCopy = routeCopy.circuits[item.id];
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                data-testid={`circuit-tab-${item.id}`}
                onClick={() => handleSelectCircuit(item.id)}
                className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-[#0A1931] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {itemCopy.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Route Map + Clickable Leg Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Google Map Canvas */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0A1931] truncate">
                  {circuitCopy.title}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {circuitCopy.subtitle}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {computingRoute ? (
                  <span className="text-[11px] font-medium text-[#8A6608]">
                    {routeCopy.computingRouteLabel}
                  </span>
                ) : (
                  <span className="text-[11px] font-mono text-slate-600 tabular-nums">
                    {formatDistanceKm(summary.totalDistanceKm, 'km')} ·{' '}
                    {formatDurationMinutes(summary.totalMinutes, 'minutes')}
                  </span>
                )}
                {MAPS_API_KEY && (
                  <LiveRoadRouteButton
                    selectedLeg={selectedLeg}
                    computingRoute={computingRoute}
                    alreadyResolved={Boolean(liveMetricsByLegId[selectedLeg.id])}
                    onComputingChange={setComputingRoute}
                    onLegMetricsResolved={handleLegMetricsResolved}
                  />
                )}
                <button
                  type="button"
                  onClick={handleFitFullCircuit}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#0A1931] bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3 h-3" aria-hidden="true" />
                  <span>{routeCopy.fitFullRouteBtn}</span>
                </button>
              </div>
            </div>

            {MAPS_API_KEY ? (
              <LiveOrFallbackCanvas
                circuit={circuit}
                selectedLeg={selectedLeg}
                fitNonce={fitNonce}
                fitScope={fitScope}
                liveMetricsByLegId={liveMetricsByLegId}
                onSelectLeg={handleSelectLeg}
              />
            ) : (
              <InteractiveVectorRouteFallback
                circuit={circuit}
                selectedLeg={selectedLeg}
                onSelectLeg={handleSelectLeg}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
              <span>{routeCopy.clickLegHint}</span>
            </span>
            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
              {routeCopy.totalDistanceLabel}: {summary.totalDistanceKm} km ·{' '}
              {routeCopy.stopsCountLabel(circuit.stops.length)}
            </span>
          </div>
        </div>

        {/* Clickable Route Legs List + Selected Leg Details */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5 max-h-[245px] overflow-y-auto">
            {circuit.legs.map((leg) => {
              const isSelected = leg.id === selectedLeg.id;
              const live = liveMetricsByLegId[leg.id];
              const legDist =
                live?.distanceMeters && live.distanceMeters > 0
                  ? formatDistanceKm(live.distanceMeters, 'meters')
                  : formatDistanceKm(leg.estimatedDistanceKm, 'km');
              const legDur =
                live?.durationMillis && live.durationMillis > 0
                  ? formatDurationMinutes(live.durationMillis, 'millis')
                  : formatDurationMinutes(
                      leg.estimatedDurationMinutes,
                      'minutes'
                    );

              return (
                <button
                  key={leg.id}
                  type="button"
                  data-testid={`route-leg-btn-${leg.id}`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectLeg(leg.id)}
                  className={`w-full px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#0A1931] border-[#0A1931] text-white'
                      : 'bg-slate-50/80 border-slate-200 text-[#0A1931] hover:bg-slate-100'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span
                        className={`font-mono font-semibold ${
                          isSelected ? 'text-[#D4AF37]' : 'text-[#8A6608]'
                        }`}
                      >
                        {routeCopy.legPrefix(leg.index + 1)}
                      </span>
                      <span
                        className={
                          isSelected ? 'text-slate-300' : 'text-slate-500'
                        }
                      >
                        · {routeCopy.modes[leg.mode]}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold truncate mt-0.5">
                      {leg.fromName} → {leg.toName}
                    </p>
                  </div>

                  <div className="text-right shrink-0 font-mono text-[11px] tabular-nums">
                    <div className="font-semibold">{legDist}</div>
                    <div
                      className={
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }
                    >
                      {legDur}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Focused Selected Leg Details Card */}
          <div
            data-testid="selected-leg-details"
            className="flex-1 bg-white border border-[#0A1931]/20 rounded-xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#8A6608]">
                  {routeCopy.selectedLegEyebrow(
                    selectedLeg.index + 1,
                    circuit.legs.length
                  )}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
                  <LegModeIcon
                    mode={selectedLeg.mode}
                    className="w-3.5 h-3.5 text-[#8A6608]"
                  />
                  <span>
                    {isLiveRoutesActive
                      ? routeCopy.liveRoutesBadge
                      : routeCopy.guideEstimateBadge}
                  </span>
                </span>
              </div>

              <h4 className="font-display text-xl sm:text-2xl font-semibold text-[#0A1931] flex items-center flex-wrap gap-2">
                <span>{selectedLeg.fromName}</span>
                <ArrowRight
                  className="w-4 h-4 text-[#8A6608] shrink-0"
                  aria-hidden="true"
                />
                <span>{selectedLeg.toName}</span>
              </h4>

              <div className="grid grid-cols-3 gap-2.5 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div>
                  <span className="block text-[11px] text-slate-500">
                    {routeCopy.distanceLabel}
                  </span>
                  <span
                    data-testid="selected-leg-distance"
                    className="font-mono text-sm font-semibold text-[#0A1931] tabular-nums"
                  >
                    {activeDistanceLabel}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-slate-500">
                    {routeCopy.durationLabel}
                  </span>
                  <span
                    data-testid="selected-leg-duration"
                    className="font-mono text-sm font-semibold text-[#0A1931] tabular-nums"
                  >
                    {activeDurationLabel}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-slate-500">
                    {routeCopy.transferModeLabel}
                  </span>
                  <span className="text-xs font-semibold text-[#0A1931] leading-tight block mt-0.5">
                    {activeModeLabel}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                <div>
                  <span className="font-semibold text-[#0A1931]">
                    {routeCopy.terrainHeading}:{' '}
                  </span>
                  <span>{activeLegCopy?.terrainNote}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#0A1931]">
                    {routeCopy.highlightHeading}:{' '}
                  </span>
                  <span>{activeLegCopy?.highlightSummary}</span>
                </div>
                {activeLegCopy?.borderNote && (
                  <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-lg text-amber-950">
                    <span className="font-semibold">
                      {routeCopy.borderHandoverHeading}:{' '}
                    </span>
                    <span>{activeLegCopy.borderNote}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-testid="book-selected-leg-btn"
                onClick={() =>
                  onBookFromLeg({
                    packageId: selectedLeg.recommendedPackageId,
                    destinationName: selectedLeg.toName,
                    bookingNote: buildLegBookingNote({
                      circuitTitle: circuitCopy.title,
                      legTitle: `${selectedLeg.fromName} → ${selectedLeg.toName}`,
                      modeLabel: activeModeLabel,
                      distanceLabel: activeDistanceLabel,
                      durationLabel: activeDurationLabel,
                    }),
                  })
                }
                className="flex-1 py-2.5 px-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{routeCopy.bookLegBtn}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#0A1931] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{routeCopy.openDirectionsBtn}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
