import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EAST_AFRICA_AIRPORTS,
  calculateHaversineKm,
  lookupFlightArrival,
  normalizeFlightNumber,
} from './flightTracker';

test('normalizeFlightNumber cleans whitespace and casing safely', () => {
  assert.equal(normalizeFlightNumber(' kq 101 '), 'KQ101');
  assert.equal(normalizeFlightNumber('kl571'), 'KL571');
});

test('lookupFlightArrival maps well-known international and regional safari routes accurately', () => {
  const kq101 = lookupFlightArrival('kq 101');
  assert.equal(kq101.isValid, true);
  assert.equal(kq101.flightNumber, 'KQ101');
  assert.equal(kq101.airport.code, 'NBO');
  assert.equal(kq101.airline, 'Kenya Airways');

  const kq604 = lookupFlightArrival('KQ604');
  assert.equal(kq604.isValid, true);
  assert.equal(kq604.airport.code, 'MBA');

  const kl571 = lookupFlightArrival('KL571');
  assert.equal(kl571.isValid, true);
  assert.equal(kl571.airport.code, 'JRO');
  assert.equal(kl571.airline, 'KLM Royal Dutch Airlines');

  const pw715 = lookupFlightArrival('PW715');
  assert.equal(pw715.isValid, true);
  assert.equal(pw715.airport.code, 'ZNZ');

  const jm862 = lookupFlightArrival('JM862');
  assert.equal(jm862.isValid, true);
  assert.equal(jm862.airport.code, 'UKA');
  assert.equal(jm862.bufferMinutesRecommended, 20);
});

test('lookupFlightArrival supports airport override, unknown carriers, invalid flight formatting, and haversine distances', () => {
  const override = lookupFlightArrival('BA065', 'MBA');
  assert.equal(override.isValid, true);
  assert.equal(override.airline, 'British Airways');
  assert.equal(override.airport.code, 'MBA');
  assert.ok(override.pickupWindowNote.includes('Cradle and Trails Tours'));

  const invalid = lookupFlightArrival('??');
  assert.equal(invalid.isValid, false);

  const nbo = EAST_AFRICA_AIRPORTS.find((a) => a.code === 'NBO')!;
  const mba = EAST_AFRICA_AIRPORTS.find((a) => a.code === 'MBA')!;
  const km = calculateHaversineKm(nbo, mba);
  assert.ok(km > 390 && km < 460, `Expected NBO-MBA air distance around 425 km, got ${km}`);
});
