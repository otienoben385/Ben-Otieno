export type RouteCircuitId =
  | 'kenya-bush-coast'
  | 'kenya-tanzania-migration'
  | 'swahili-coast-parks';

export type LegTravelMode =
  | 'drive'
  | 'border-drive'
  | 'flight'
  | 'marine-transfer';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface RouteStop {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  destinationId?: string;
  isBorderPost?: boolean;
}

export interface DestinationRouteLeg {
  id: string;
  index: number;
  circuitId: RouteCircuitId;
  fromStopId: string;
  toStopId: string;
  fromName: string;
  toName: string;
  fromCoords: LatLngPoint;
  toCoords: LatLngPoint;
  mode: LegTravelMode;
  estimatedDistanceKm: number;
  estimatedDurationMinutes: number;
  recommendedPackageId: string;
  destinationId?: string;
}

export interface DestinationCircuit {
  id: RouteCircuitId;
  recommendedPackageId: string;
  stops: RouteStop[];
  legs: DestinationRouteLeg[];
}

export interface LiveLegMetrics {
  distanceMeters?: number;
  durationMillis?: number;
  path?: LatLngPoint[];
  source: 'google-routes-api' | 'fallback-geometry';
}

const STOPS: Record<string, RouteStop> = {
  nairobi: {
    id: 'nairobi',
    name: 'Nairobi',
    country: 'Kenya',
    lat: -1.2921,
    lng: 36.8219,
  },
  mara: {
    id: 'mara',
    name: 'Maasai Mara',
    country: 'Kenya',
    lat: -1.4931,
    lng: 35.1439,
    destinationId: 'dest-mara',
  },
  amboseli: {
    id: 'amboseli',
    name: 'Amboseli',
    country: 'Kenya',
    lat: -2.6527,
    lng: 37.2606,
    destinationId: 'dest-amboseli',
  },
  tsavo: {
    id: 'tsavo',
    name: 'Tsavo West & East',
    country: 'Kenya',
    lat: -2.9894,
    lng: 38.4581,
    destinationId: 'dest-tsavo',
  },
  diani: {
    id: 'diani',
    name: 'Diani Beach',
    country: 'Kenya',
    lat: -4.2798,
    lng: 39.5947,
    destinationId: 'dest-diani',
  },
  wasini: {
    id: 'wasini',
    name: 'Wasini Island',
    country: 'Kenya',
    lat: -4.6594,
    lng: 39.3736,
    destinationId: 'dest-wasini',
  },
  isebania: {
    id: 'isebania',
    name: 'Isebania Border',
    country: 'Kenya / Tanzania',
    lat: -1.2414,
    lng: 34.4775,
    isBorderPost: true,
  },
  serengeti: {
    id: 'serengeti',
    name: 'Serengeti',
    country: 'Tanzania',
    lat: -2.3333,
    lng: 34.8333,
    destinationId: 'dest-serengeti',
  },
  ngorongoro: {
    id: 'ngorongoro',
    name: 'Ngorongoro Crater',
    country: 'Tanzania',
    lat: -3.1618,
    lng: 35.5877,
  },
  arusha: {
    id: 'arusha',
    name: 'Arusha',
    country: 'Tanzania',
    lat: -3.3869,
    lng: 36.683,
  },
  zanzibar: {
    id: 'zanzibar',
    name: 'Zanzibar',
    country: 'Tanzania',
    lat: -6.1659,
    lng: 39.2026,
  },
  lamuMombasa: {
    id: 'lamuMombasa',
    name: 'Lamu & Mombasa',
    country: 'Kenya',
    lat: -4.0435,
    lng: 39.6682,
    destinationId: 'dest-lamu',
  },
  watamu: {
    id: 'watamu',
    name: 'Watamu / Malindi',
    country: 'Kenya',
    lat: -3.3522,
    lng: 40.0209,
    destinationId: 'dest-watamu',
  },
};

export const DESTINATION_CIRCUITS: DestinationCircuit[] = [
  {
    id: 'kenya-bush-coast',
    recommendedPackageId: 'bush-beach-combo',
    stops: [
      STOPS.nairobi,
      STOPS.mara,
      STOPS.amboseli,
      STOPS.tsavo,
      STOPS.diani,
      STOPS.wasini,
    ],
    legs: [
      {
        id: 'kbc-leg-1',
        index: 0,
        circuitId: 'kenya-bush-coast',
        fromStopId: 'nairobi',
        toStopId: 'mara',
        fromName: STOPS.nairobi.name,
        toName: STOPS.mara.name,
        fromCoords: { lat: STOPS.nairobi.lat, lng: STOPS.nairobi.lng },
        toCoords: { lat: STOPS.mara.lat, lng: STOPS.mara.lng },
        mode: 'drive',
        estimatedDistanceKm: 265,
        estimatedDurationMinutes: 315,
        recommendedPackageId: 'bush-beach-combo',
        destinationId: 'dest-mara',
      },
      {
        id: 'kbc-leg-2',
        index: 1,
        circuitId: 'kenya-bush-coast',
        fromStopId: 'mara',
        toStopId: 'amboseli',
        fromName: STOPS.mara.name,
        toName: STOPS.amboseli.name,
        fromCoords: { lat: STOPS.mara.lat, lng: STOPS.mara.lng },
        toCoords: { lat: STOPS.amboseli.lat, lng: STOPS.amboseli.lng },
        mode: 'drive',
        estimatedDistanceKm: 410,
        estimatedDurationMinutes: 420,
        recommendedPackageId: 'bush-safari',
        destinationId: 'dest-amboseli',
      },
      {
        id: 'kbc-leg-3',
        index: 2,
        circuitId: 'kenya-bush-coast',
        fromStopId: 'amboseli',
        toStopId: 'tsavo',
        fromName: STOPS.amboseli.name,
        toName: STOPS.tsavo.name,
        fromCoords: { lat: STOPS.amboseli.lat, lng: STOPS.amboseli.lng },
        toCoords: { lat: STOPS.tsavo.lat, lng: STOPS.tsavo.lng },
        mode: 'drive',
        estimatedDistanceKm: 195,
        estimatedDurationMinutes: 210,
        recommendedPackageId: 'bush-safari',
        destinationId: 'dest-tsavo',
      },
      {
        id: 'kbc-leg-4',
        index: 3,
        circuitId: 'kenya-bush-coast',
        fromStopId: 'tsavo',
        toStopId: 'diani',
        fromName: STOPS.tsavo.name,
        toName: STOPS.diani.name,
        fromCoords: { lat: STOPS.tsavo.lat, lng: STOPS.tsavo.lng },
        toCoords: { lat: STOPS.diani.lat, lng: STOPS.diani.lng },
        mode: 'drive',
        estimatedDistanceKm: 245,
        estimatedDurationMinutes: 255,
        recommendedPackageId: 'bush-beach-combo',
        destinationId: 'dest-diani',
      },
      {
        id: 'kbc-leg-5',
        index: 4,
        circuitId: 'kenya-bush-coast',
        fromStopId: 'diani',
        toStopId: 'wasini',
        fromName: STOPS.diani.name,
        toName: STOPS.wasini.name,
        fromCoords: { lat: STOPS.diani.lat, lng: STOPS.diani.lng },
        toCoords: { lat: STOPS.wasini.lat, lng: STOPS.wasini.lng },
        mode: 'marine-transfer',
        estimatedDistanceKm: 58,
        estimatedDurationMinutes: 85,
        recommendedPackageId: 'coastal-explorer',
        destinationId: 'dest-wasini',
      },
    ],
  },
  {
    id: 'kenya-tanzania-migration',
    recommendedPackageId: 'kenya-tanzania-combo',
    stops: [
      STOPS.nairobi,
      STOPS.mara,
      STOPS.isebania,
      STOPS.serengeti,
      STOPS.ngorongoro,
      STOPS.arusha,
      STOPS.zanzibar,
    ],
    legs: [
      {
        id: 'ktm-leg-1',
        index: 0,
        circuitId: 'kenya-tanzania-migration',
        fromStopId: 'nairobi',
        toStopId: 'mara',
        fromName: STOPS.nairobi.name,
        toName: STOPS.mara.name,
        fromCoords: { lat: STOPS.nairobi.lat, lng: STOPS.nairobi.lng },
        toCoords: { lat: STOPS.mara.lat, lng: STOPS.mara.lng },
        mode: 'drive',
        estimatedDistanceKm: 265,
        estimatedDurationMinutes: 315,
        recommendedPackageId: 'kenya-tanzania-combo',
        destinationId: 'dest-mara',
      },
      {
        id: 'ktm-leg-2',
        index: 1,
        circuitId: 'kenya-tanzania-migration',
        fromStopId: 'mara',
        toStopId: 'isebania',
        fromName: STOPS.mara.name,
        toName: STOPS.isebania.name,
        fromCoords: { lat: STOPS.mara.lat, lng: STOPS.mara.lng },
        toCoords: { lat: STOPS.isebania.lat, lng: STOPS.isebania.lng },
        mode: 'border-drive',
        estimatedDistanceKm: 135,
        estimatedDurationMinutes: 165,
        recommendedPackageId: 'kenya-tanzania-combo',
      },
      {
        id: 'ktm-leg-3',
        index: 2,
        circuitId: 'kenya-tanzania-migration',
        fromStopId: 'isebania',
        toStopId: 'serengeti',
        fromName: STOPS.isebania.name,
        toName: STOPS.serengeti.name,
        fromCoords: { lat: STOPS.isebania.lat, lng: STOPS.isebania.lng },
        toCoords: { lat: STOPS.serengeti.lat, lng: STOPS.serengeti.lng },
        mode: 'border-drive',
        estimatedDistanceKm: 195,
        estimatedDurationMinutes: 240,
        recommendedPackageId: 'serengeti-tanzania',
        destinationId: 'dest-serengeti',
      },
      {
        id: 'ktm-leg-4',
        index: 3,
        circuitId: 'kenya-tanzania-migration',
        fromStopId: 'serengeti',
        toStopId: 'ngorongoro',
        fromName: STOPS.serengeti.name,
        toName: STOPS.ngorongoro.name,
        fromCoords: { lat: STOPS.serengeti.lat, lng: STOPS.serengeti.lng },
        toCoords: { lat: STOPS.ngorongoro.lat, lng: STOPS.ngorongoro.lng },
        mode: 'drive',
        estimatedDistanceKm: 145,
        estimatedDurationMinutes: 185,
        recommendedPackageId: 'serengeti-tanzania',
      },
      {
        id: 'ktm-leg-5',
        index: 4,
        circuitId: 'kenya-tanzania-migration',
        fromStopId: 'ngorongoro',
        toStopId: 'arusha',
        fromName: STOPS.ngorongoro.name,
        toName: STOPS.arusha.name,
        fromCoords: { lat: STOPS.ngorongoro.lat, lng: STOPS.ngorongoro.lng },
        toCoords: { lat: STOPS.arusha.lat, lng: STOPS.arusha.lng },
        mode: 'drive',
        estimatedDistanceKm: 185,
        estimatedDurationMinutes: 210,
        recommendedPackageId: 'serengeti-tanzania',
      },
      {
        id: 'ktm-leg-6',
        index: 5,
        circuitId: 'kenya-tanzania-migration',
        fromStopId: 'arusha',
        toStopId: 'zanzibar',
        fromName: STOPS.arusha.name,
        toName: STOPS.zanzibar.name,
        fromCoords: { lat: STOPS.arusha.lat, lng: STOPS.arusha.lng },
        toCoords: { lat: STOPS.zanzibar.lat, lng: STOPS.zanzibar.lng },
        mode: 'flight',
        estimatedDistanceKm: 425,
        estimatedDurationMinutes: 75,
        recommendedPackageId: 'kenya-tanzania-combo',
      },
    ],
  },
  {
    id: 'swahili-coast-parks',
    recommendedPackageId: 'coastal-explorer',
    stops: [
      STOPS.lamuMombasa,
      STOPS.watamu,
      STOPS.tsavo,
      STOPS.amboseli,
      STOPS.diani,
    ],
    legs: [
      {
        id: 'scp-leg-1',
        index: 0,
        circuitId: 'swahili-coast-parks',
        fromStopId: 'lamuMombasa',
        toStopId: 'watamu',
        fromName: STOPS.lamuMombasa.name,
        toName: STOPS.watamu.name,
        fromCoords: { lat: STOPS.lamuMombasa.lat, lng: STOPS.lamuMombasa.lng },
        toCoords: { lat: STOPS.watamu.lat, lng: STOPS.watamu.lng },
        mode: 'drive',
        estimatedDistanceKm: 108,
        estimatedDurationMinutes: 140,
        recommendedPackageId: 'coastal-explorer',
        destinationId: 'dest-watamu',
      },
      {
        id: 'scp-leg-2',
        index: 1,
        circuitId: 'swahili-coast-parks',
        fromStopId: 'watamu',
        toStopId: 'tsavo',
        fromName: STOPS.watamu.name,
        toName: STOPS.tsavo.name,
        fromCoords: { lat: STOPS.watamu.lat, lng: STOPS.watamu.lng },
        toCoords: { lat: STOPS.tsavo.lat, lng: STOPS.tsavo.lng },
        mode: 'drive',
        estimatedDistanceKm: 230,
        estimatedDurationMinutes: 240,
        recommendedPackageId: 'bush-safari',
        destinationId: 'dest-tsavo',
      },
      {
        id: 'scp-leg-3',
        index: 2,
        circuitId: 'swahili-coast-parks',
        fromStopId: 'tsavo',
        toStopId: 'amboseli',
        fromName: STOPS.tsavo.name,
        toName: STOPS.amboseli.name,
        fromCoords: { lat: STOPS.tsavo.lat, lng: STOPS.tsavo.lng },
        toCoords: { lat: STOPS.amboseli.lat, lng: STOPS.amboseli.lng },
        mode: 'drive',
        estimatedDistanceKm: 195,
        estimatedDurationMinutes: 210,
        recommendedPackageId: 'bush-safari',
        destinationId: 'dest-amboseli',
      },
      {
        id: 'scp-leg-4',
        index: 3,
        circuitId: 'swahili-coast-parks',
        fromStopId: 'amboseli',
        toStopId: 'diani',
        fromName: STOPS.amboseli.name,
        toName: STOPS.diani.name,
        fromCoords: { lat: STOPS.amboseli.lat, lng: STOPS.amboseli.lng },
        toCoords: { lat: STOPS.diani.lat, lng: STOPS.diani.lng },
        mode: 'drive',
        estimatedDistanceKm: 415,
        estimatedDurationMinutes: 425,
        recommendedPackageId: 'new-year-package',
        destinationId: 'dest-diani',
      },
    ],
  },
];

export function getCircuitById(circuitId: RouteCircuitId): DestinationCircuit {
  return (
    DESTINATION_CIRCUITS.find((circuit) => circuit.id === circuitId) ??
    DESTINATION_CIRCUITS[0]
  );
}

export function resolveRouteSelectionForDestination(destinationId: string): {
  circuitId: RouteCircuitId;
  legId: string;
} {
  for (const circuit of DESTINATION_CIRCUITS) {
    const matchedLeg = circuit.legs.find(
      (leg) => leg.destinationId === destinationId
    );
    if (matchedLeg) {
      return { circuitId: circuit.id, legId: matchedLeg.id };
    }
    const matchedStop = circuit.stops.find(
      (stop) => stop.destinationId === destinationId
    );
    if (matchedStop) {
      const attachedLeg =
        circuit.legs.find(
          (leg) =>
            leg.toStopId === matchedStop.id || leg.fromStopId === matchedStop.id
        ) ?? circuit.legs[0];
      return { circuitId: circuit.id, legId: attachedLeg.id };
    }
  }
  return {
    circuitId: DESTINATION_CIRCUITS[0].id,
    legId: DESTINATION_CIRCUITS[0].legs[0].id,
  };
}

export function isOverlandRoadLeg(mode: LegTravelMode): boolean {
  return mode === 'drive' || mode === 'border-drive';
}

export function formatDistanceKm(
  value: number,
  unit: 'meters' | 'km' = 'km'
): string {
  const km = unit === 'meters' ? value / 1000 : value;
  if (!Number.isFinite(km) || km <= 0) return '0 km';
  return `${Math.round(km)} km`;
}

export function formatDurationMinutes(
  value: number,
  unit: 'millis' | 'minutes' = 'minutes'
): string {
  const totalMinutes =
    unit === 'millis' ? Math.round(value / 60000) : Math.round(value);
  if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) return '0m';
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function computeCircuitSummary(
  circuit: DestinationCircuit,
  liveMetricsByLegId: Record<string, LiveLegMetrics> = {}
): {
  totalDistanceKm: number;
  totalMinutes: number;
  roadLegsCount: number;
  airOrMarineLegsCount: number;
  liveComputedCount: number;
} {
  let totalDistanceKm = 0;
  let totalMinutes = 0;
  let roadLegsCount = 0;
  let airOrMarineLegsCount = 0;
  let liveComputedCount = 0;

  for (const leg of circuit.legs) {
    const live = liveMetricsByLegId[leg.id];
    const km =
      live?.distanceMeters && live.distanceMeters > 0
        ? live.distanceMeters / 1000
        : leg.estimatedDistanceKm;
    const mins =
      live?.durationMillis && live.durationMillis > 0
        ? live.durationMillis / 60000
        : leg.estimatedDurationMinutes;

    totalDistanceKm += km;
    totalMinutes += mins;

    if (isOverlandRoadLeg(leg.mode)) {
      roadLegsCount += 1;
    } else {
      airOrMarineLegsCount += 1;
    }

    if (live?.source === 'google-routes-api') {
      liveComputedCount += 1;
    }
  }

  return {
    totalDistanceKm: Math.round(totalDistanceKm),
    totalMinutes: Math.round(totalMinutes),
    roadLegsCount,
    airOrMarineLegsCount,
    liveComputedCount,
  };
}

export function buildGreatCircleArcPath(
  from: LatLngPoint,
  to: LatLngPoint,
  segments = 18,
  curvature = 0.08
): LatLngPoint[] {
  const safeSegments = Math.max(2, Math.floor(segments));
  const points: LatLngPoint[] = [];
  const dLat = to.lat - from.lat;
  const dLng = to.lng - from.lng;
  const dist = Math.hypot(dLat, dLng);
  // Perpendicular normal for gentle visual arc separation
  const normLat = dist > 0 ? -dLng / dist : 0;
  const normLng = dist > 0 ? dLat / dist : 0;

  for (let i = 0; i <= safeSegments; i += 1) {
    const t = i / safeSegments;
    const arcOffset = Math.sin(t * Math.PI) * dist * curvature;
    points.push({
      lat: Number((from.lat + dLat * t + normLat * arcOffset).toFixed(5)),
      lng: Number((from.lng + dLng * t + normLng * arcOffset).toFixed(5)),
    });
  }
  return points;
}

export function buildGoogleMapsDirectionsUrl(
  from: LatLngPoint,
  to: LatLngPoint,
  mode: LegTravelMode
): string {
  const originParam = `${from.lat.toFixed(4)},${from.lng.toFixed(4)}`;
  const destParam = `${to.lat.toFixed(4)},${to.lng.toFixed(4)}`;
  const travelModeParam =
    mode === 'flight' || mode === 'marine-transfer' ? 'transit' : 'driving';
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    originParam
  )}&destination=${encodeURIComponent(destParam)}&travelmode=${travelModeParam}`;
}

export function buildLegBookingNote(params: {
  circuitTitle: string;
  legTitle: string;
  modeLabel: string;
  distanceLabel: string;
  durationLabel: string;
}): string {
  return `${params.circuitTitle} — ${params.legTitle} (${params.modeLabel}, ${params.distanceLabel}, ~${params.durationLabel}).`;
}

export interface ProjectedSvgPoint {
  x: number;
  y: number;
}

export function projectLatLngToSvg(
  points: LatLngPoint[],
  width: number,
  height: number,
  padding = 40
): ProjectedSvgPoint[] {
  if (points.length === 0) return [];
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;

  for (const pt of points) {
    if (pt.lat < minLat) minLat = pt.lat;
    if (pt.lat > maxLat) maxLat = pt.lat;
    if (pt.lng < minLng) minLng = pt.lng;
    if (pt.lng > maxLng) maxLng = pt.lng;
  }

  const latSpan = Math.max(0.4, maxLat - minLat);
  const lngSpan = Math.max(0.4, maxLng - minLng);
  const usableW = Math.max(10, width - padding * 2);
  const usableH = Math.max(10, height - padding * 2);
  const scale = Math.min(usableW / lngSpan, usableH / latSpan);

  const renderedW = lngSpan * scale;
  const renderedH = latSpan * scale;
  const offsetX = padding + (usableW - renderedW) / 2;
  const offsetY = padding + (usableH - renderedH) / 2;

  return points.map((pt) => ({
    x: Number((offsetX + (pt.lng - minLng) * scale).toFixed(2)),
    y: Number((offsetY + (maxLat - pt.lat) * scale).toFixed(2)),
  }));
}

export function isRoutesQuotaError(err: unknown): boolean {
  if (!err) return false;
  const raw =
    typeof err === 'string'
      ? err
      : err instanceof Error
        ? `${err.name} ${err.message}`
        : JSON.stringify(err);
  const normalized = raw.toUpperCase();
  if (
    normalized.includes('ZERO_RESULTS') ||
    normalized.includes('NOT_FOUND')
  ) {
    return false;
  }
  return (
    normalized.includes('RESOURCE_EXHAUSTED') ||
    normalized.includes('OVER_QUERY_LIMIT') ||
    normalized.includes('QUOTAEXCEEDED') ||
    normalized.includes('OVERQUOTAMAPERROR') ||
    /\b429\b/.test(normalized)
  );
}
