import test from 'node:test';
import assert from 'node:assert/strict';
import { DESTINATIONS } from '../data/tours';
import {
  DESTINATION_CIRCUITS,
  buildGoogleMapsDirectionsUrl,
  buildGreatCircleArcPath,
  buildLegBookingNote,
  computeCircuitSummary,
  formatDistanceKm,
  formatDurationMinutes,
  getCircuitById,
  isRoutesQuotaError,
  projectLatLngToSvg,
  resolveRouteSelectionForDestination,
} from './destinationRoutes';

test('all destination circuits have contiguous connected stops and valid East African coordinates', () => {
  assert.equal(DESTINATION_CIRCUITS.length, 3);
  for (const circuit of DESTINATION_CIRCUITS) {
    assert.ok(circuit.stops.length >= 5);
    assert.equal(circuit.legs.length, circuit.stops.length - 1);
    circuit.stops.forEach((stop) => {
      assert.ok(stop.lat <= 5 && stop.lat >= -10, `Invalid lat for ${stop.name}`);
      assert.ok(stop.lng >= 30 && stop.lng <= 45, `Invalid lng for ${stop.name}`);
    });
    circuit.legs.forEach((leg, idx) => {
      assert.equal(leg.index, idx);
      assert.equal(leg.fromStopId, circuit.stops[idx].id);
      assert.equal(leg.toStopId, circuit.stops[idx + 1].id);
      assert.ok(leg.estimatedDistanceKm > 0);
      assert.ok(leg.estimatedDurationMinutes > 0);
    });
  }
});

test('resolveRouteSelectionForDestination maps every destination card to a circuit and leg', () => {
  for (const dest of DESTINATIONS) {
    const resolved = resolveRouteSelectionForDestination(dest.id);
    const circuit = getCircuitById(resolved.circuitId);
    assert.equal(circuit.id, resolved.circuitId);
    assert.ok(
      circuit.legs.some((leg) => leg.id === resolved.legId),
      `Expected valid leg for destination ${dest.id}`
    );
  }
});

test('computeCircuitSummary combines live Google Routes API metrics with fallback estimates', () => {
  const circuit = getCircuitById('kenya-tanzania-migration');
  const baseline = computeCircuitSummary(circuit, {});
  assert.equal(baseline.liveComputedCount, 0);
  assert.equal(baseline.roadLegsCount, 5);
  assert.equal(baseline.airOrMarineLegsCount, 1);

  const firstLeg = circuit.legs[0];
  const withLive = computeCircuitSummary(circuit, {
    [firstLeg.id]: {
      distanceMeters: 280000,
      durationMillis: 19200000, // 320 mins
      source: 'google-routes-api',
    },
  });
  assert.equal(withLive.liveComputedCount, 1);
  assert.equal(
    withLive.totalDistanceKm,
    baseline.totalDistanceKm - firstLeg.estimatedDistanceKm + 280
  );
  assert.equal(
    withLive.totalMinutes,
    baseline.totalMinutes - firstLeg.estimatedDurationMinutes + 320
  );
});

test('formatDistanceKm, formatDurationMinutes, and buildGreatCircleArcPath behave deterministically', () => {
  assert.equal(formatDistanceKm(265400, 'meters'), '265 km');
  assert.equal(formatDistanceKm(410, 'km'), '410 km');
  assert.equal(formatDurationMinutes(315, 'minutes'), '5h 15m');
  assert.equal(formatDurationMinutes(4500000, 'millis'), '1h 15m');

  const from = { lat: -3.3869, lng: 36.683 };
  const to = { lat: -6.1659, lng: 39.2026 };
  const arc = buildGreatCircleArcPath(from, to, 12, 0.08);
  assert.equal(arc.length, 13);
  assert.deepEqual(arc[0], { lat: -3.3869, lng: 36.683 });
  assert.deepEqual(arc[arc.length - 1], { lat: -6.1659, lng: 39.2026 });
});

test('projectLatLngToSvg clamps coordinates within padded SVG viewport and Google Maps dir URL formats cleanly', () => {
  const circuit = getCircuitById('kenya-bush-coast');
  const projected = projectLatLngToSvg(circuit.stops, 640, 360, 36);
  assert.equal(projected.length, circuit.stops.length);
  for (const pt of projected) {
    assert.ok(pt.x >= 35.9 && pt.x <= 604.1);
    assert.ok(pt.y >= 35.9 && pt.y <= 324.1);
  }

  const leg = circuit.legs[0];
  const url = buildGoogleMapsDirectionsUrl(leg.fromCoords, leg.toCoords, leg.mode);
  assert.ok(url.startsWith('https://www.google.com/maps/dir/?api=1'));
  assert.ok(url.includes('travelmode=driving'));

  const note = buildLegBookingNote({
    circuitTitle: 'Kenya Bush & Coast',
    legTitle: 'Nairobi -> Maasai Mara',
    modeLabel: '4x4 Overland',
    distanceLabel: '265 km',
    durationLabel: '5h 15m',
  });
  assert.ok(note.includes('Kenya Bush & Coast'));
  assert.ok(note.includes('265 km'));
});

test('isRoutesQuotaError detects quota exhaustion without flagging ZERO_RESULTS', () => {
  assert.equal(isRoutesQuotaError(new Error('RESOURCE_EXHAUSTED: 429 quota exceeded')), true);
  assert.equal(isRoutesQuotaError('OVER_QUERY_LIMIT'), true);
  assert.equal(isRoutesQuotaError(new Error('ZERO_RESULTS for waypoint')), false);
  assert.equal(isRoutesQuotaError(null), false);
});
