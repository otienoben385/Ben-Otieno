import test from 'node:test';
import assert from 'node:assert/strict';
import { DESTINATIONS, SAFARI_MAP_LOCATIONS } from '../data/tours';
import {
  convertTemp,
  formatTemp,
  getClimateForecast,
  resolvePrimaryClimateRegion,
  resolveSeasonForDate,
} from './weather';

test('resolvePrimaryClimateRegion maps every destination and map location to its East Africa climate zone', () => {
  const expectedByDest: Record<string, string> = {
    'dest-serengeti': 'northern-tanzania',
    'dest-mara': 'maasai-mara',
    'dest-amboseli': 'amboseli-kilimanjaro',
    'dest-tsavo': 'tsavo-bush',
    'dest-diani': 'south-coast',
    'dest-wasini': 'south-coast',
    'dest-watamu': 'north-coast',
    'dest-lamu': 'north-coast',
  };

  for (const dest of DESTINATIONS) {
    assert.equal(
      resolvePrimaryClimateRegion(dest.id),
      expectedByDest[dest.id],
      `Expected ${dest.id} to resolve to ${expectedByDest[dest.id]}`
    );
  }

  const expectedByMap: Record<string, string> = {
    'map-serengeti': 'northern-tanzania',
    'map-mara': 'maasai-mara',
    'map-amboseli': 'amboseli-kilimanjaro',
    'map-diani': 'south-coast',
  };

  for (const loc of SAFARI_MAP_LOCATIONS) {
    assert.equal(
      resolvePrimaryClimateRegion(loc.id),
      expectedByMap[loc.id],
      `Expected ${loc.id} to resolve to ${expectedByMap[loc.id]}`
    );
  }

  assert.equal(resolvePrimaryClimateRegion('unknown-id'), 'northern-tanzania');
});

test('resolveSeasonForDate resolves East Africa dry, short-rains, warm-humid, and long-rains windows', () => {
  assert.equal(resolveSeasonForDate('2026-07-15'), 'dry-sunny');
  assert.equal(resolveSeasonForDate('2026-11-15'), 'short-rains');
  assert.equal(resolveSeasonForDate('2026-12-20'), 'warm-humid');
  assert.equal(resolveSeasonForDate('2026-04-15'), 'long-rains');
  assert.equal(resolveSeasonForDate(undefined), 'short-rains');
});

test('convertTemp and formatTemp handle Celsius, Fahrenheit, negative values, and non-finite inputs', () => {
  assert.equal(convertTemp(28, 'C'), 28);
  assert.equal(convertTemp(28, 'F'), 82);
  assert.equal(convertTemp(-1, 'C'), -1);
  assert.equal(convertTemp(-1, 'F'), 30);
  assert.equal(convertTemp(Number.NaN, 'F'), 0);

  assert.equal(formatTemp(28, 'C'), '28°C');
  assert.equal(formatTemp(28, 'F'), '82°F');
});

test('getClimateForecast adjusts highland safari vs coastal marine conditions by season', () => {
  const serengetiDry = getClimateForecast('dest-serengeti', '2026-07-15');
  assert.equal(serengetiDry.regionId, 'northern-tanzania');
  assert.equal(serengetiDry.season, 'dry-sunny');
  assert.equal(serengetiDry.waterTempC, undefined);
  assert.equal(serengetiDry.outlook.length, 4);
  assert.ok(serengetiDry.sunshineHours > 0);
  assert.equal(serengetiDry.highC, 27);
  assert.equal(serengetiDry.currentTempC, 26);

  const dianiWarm = getClimateForecast('dest-diani', '2026-12-20');
  assert.equal(dianiWarm.regionId, 'south-coast');
  assert.equal(dianiWarm.season, 'warm-humid');
  assert.equal(dianiWarm.waterTempC, 27);
  assert.equal(dianiWarm.highC, 32);
  assert.equal(dianiWarm.currentTempC, 31);
  assert.equal(convertTemp(dianiWarm.currentTempC, 'F'), 88);
  assert.equal(dianiWarm.outlook.length, 4);

  const maraLongRains = getClimateForecast('map-mara', '2026-04-15');
  assert.equal(maraLongRains.regionId, 'maasai-mara');
  assert.equal(maraLongRains.season, 'long-rains');
  assert.equal(maraLongRains.outlook[1]?.condition, 'scattered-showers');
});
