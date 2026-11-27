export type TemperatureUnit = 'C' | 'F';

export type WeatherConditionCode =
  | 'clear'
  | 'partly-cloudy'
  | 'scattered-showers'
  | 'coastal-breeze';

export type SeasonProfileCode =
  | 'dry-sunny'
  | 'short-rains'
  | 'warm-humid'
  | 'long-rains';

export type PrimaryClimateRegionId =
  | 'northern-tanzania'
  | 'maasai-mara'
  | 'amboseli-kilimanjaro'
  | 'tsavo-bush'
  | 'south-coast'
  | 'north-coast';

export interface ForecastDayItem {
  dayOffset: number;
  condition: WeatherConditionCode;
  highC: number;
  lowC: number;
  rainChancePct: number;
}

export interface RegionalClimateForecast {
  destinationId: string;
  regionId: PrimaryClimateRegionId;
  elevationMeters: number;
  season: SeasonProfileCode;
  condition: WeatherConditionCode;
  currentTempC: number;
  highC: number;
  lowC: number;
  humidityPct: number;
  windKmh: number;
  windDirection: string;
  sunshineHours: number;
  waterTempC?: number;
  outlook: ForecastDayItem[];
}

interface RegionClimateBaseline {
  regionId: PrimaryClimateRegionId;
  elevationMeters: number;
  baseHighC: number;
  baseLowC: number;
  baseHumidityPct: number;
  baseWindKmh: number;
  windDirection: string;
  sunshineHours: number;
  waterTempC?: number;
  outlookPattern: Array<{
    condition: WeatherConditionCode;
    highOffset: number;
    lowOffset: number;
    rainChancePct: number;
  }>;
}

const REGION_BASELINES: Record<PrimaryClimateRegionId, RegionClimateBaseline> = {
  'northern-tanzania': {
    regionId: 'northern-tanzania',
    elevationMeters: 1500,
    baseHighC: 27,
    baseLowC: 14,
    baseHumidityPct: 48,
    baseWindKmh: 14,
    windDirection: 'ESE',
    sunshineHours: 9.2,
    outlookPattern: [
      { condition: 'partly-cloudy', highOffset: 0, lowOffset: 0, rainChancePct: 15 },
      { condition: 'clear', highOffset: 1, lowOffset: -1, rainChancePct: 10 },
      { condition: 'clear', highOffset: 2, lowOffset: 0, rainChancePct: 5 },
      { condition: 'partly-cloudy', highOffset: 0, lowOffset: 1, rainChancePct: 20 },
    ],
  },
  'maasai-mara': {
    regionId: 'maasai-mara',
    elevationMeters: 1600,
    baseHighC: 26,
    baseLowC: 12,
    baseHumidityPct: 54,
    baseWindKmh: 12,
    windDirection: 'SE',
    sunshineHours: 8.8,
    outlookPattern: [
      { condition: 'partly-cloudy', highOffset: 0, lowOffset: 0, rainChancePct: 20 },
      { condition: 'scattered-showers', highOffset: -1, lowOffset: 1, rainChancePct: 35 },
      { condition: 'clear', highOffset: 1, lowOffset: -1, rainChancePct: 10 },
      { condition: 'partly-cloudy', highOffset: 1, lowOffset: 0, rainChancePct: 15 },
    ],
  },
  'amboseli-kilimanjaro': {
    regionId: 'amboseli-kilimanjaro',
    elevationMeters: 1150,
    baseHighC: 29,
    baseLowC: 15,
    baseHumidityPct: 44,
    baseWindKmh: 16,
    windDirection: 'E',
    sunshineHours: 9.6,
    outlookPattern: [
      { condition: 'clear', highOffset: 0, lowOffset: 0, rainChancePct: 10 },
      { condition: 'clear', highOffset: 1, lowOffset: 0, rainChancePct: 5 },
      { condition: 'partly-cloudy', highOffset: -1, lowOffset: 1, rainChancePct: 15 },
      { condition: 'clear', highOffset: 1, lowOffset: -1, rainChancePct: 10 },
    ],
  },
  'tsavo-bush': {
    regionId: 'tsavo-bush',
    elevationMeters: 650,
    baseHighC: 31,
    baseLowC: 18,
    baseHumidityPct: 46,
    baseWindKmh: 15,
    windDirection: 'SE',
    sunshineHours: 9.4,
    outlookPattern: [
      { condition: 'clear', highOffset: 0, lowOffset: 0, rainChancePct: 10 },
      { condition: 'partly-cloudy', highOffset: -1, lowOffset: 0, rainChancePct: 15 },
      { condition: 'clear', highOffset: 1, lowOffset: 1, rainChancePct: 10 },
      { condition: 'clear', highOffset: 1, lowOffset: 0, rainChancePct: 5 },
    ],
  },
  'south-coast': {
    regionId: 'south-coast',
    elevationMeters: 12,
    baseHighC: 31,
    baseLowC: 24,
    baseHumidityPct: 74,
    baseWindKmh: 19,
    windDirection: 'ENE',
    sunshineHours: 9.0,
    waterTempC: 27,
    outlookPattern: [
      { condition: 'coastal-breeze', highOffset: 0, lowOffset: 0, rainChancePct: 15 },
      { condition: 'clear', highOffset: 1, lowOffset: 0, rainChancePct: 10 },
      { condition: 'coastal-breeze', highOffset: 0, lowOffset: 1, rainChancePct: 20 },
      { condition: 'clear', highOffset: 1, lowOffset: 0, rainChancePct: 10 },
    ],
  },
  'north-coast': {
    regionId: 'north-coast',
    elevationMeters: 10,
    baseHighC: 32,
    baseLowC: 25,
    baseHumidityPct: 72,
    baseWindKmh: 21,
    windDirection: 'NE',
    sunshineHours: 9.3,
    waterTempC: 28,
    outlookPattern: [
      { condition: 'coastal-breeze', highOffset: 0, lowOffset: 0, rainChancePct: 10 },
      { condition: 'clear', highOffset: 0, lowOffset: 0, rainChancePct: 10 },
      { condition: 'clear', highOffset: 1, lowOffset: 1, rainChancePct: 5 },
      { condition: 'coastal-breeze', highOffset: 0, lowOffset: 0, rainChancePct: 15 },
    ],
  },
};

const DESTINATION_TO_REGION: Record<string, PrimaryClimateRegionId> = {
  'dest-serengeti': 'northern-tanzania',
  'map-serengeti': 'northern-tanzania',
  'dest-mara': 'maasai-mara',
  'map-mara': 'maasai-mara',
  'dest-amboseli': 'amboseli-kilimanjaro',
  'map-amboseli': 'amboseli-kilimanjaro',
  'dest-tsavo': 'tsavo-bush',
  'dest-diani': 'south-coast',
  'dest-wasini': 'south-coast',
  'map-diani': 'south-coast',
  'dest-watamu': 'north-coast',
  'dest-lamu': 'north-coast',
};

export function resolvePrimaryClimateRegion(
  destinationId: string
): PrimaryClimateRegionId {
  return DESTINATION_TO_REGION[destinationId] ?? 'northern-tanzania';
}

export function resolveSeasonForDate(dateInput?: string | Date): SeasonProfileCode {
  let month = 11; // 1-12
  if (dateInput instanceof Date && !Number.isNaN(dateInput.getTime())) {
    month = dateInput.getMonth() + 1;
  } else if (typeof dateInput === 'string' && /^\d{4}-\d{2}/.test(dateInput.trim())) {
    const parsedMonth = Number(dateInput.trim().slice(5, 7));
    if (parsedMonth >= 1 && parsedMonth <= 12) {
      month = parsedMonth;
    }
  }

  if (month === 4 || month === 5) return 'long-rains';
  if (month === 11) return 'short-rains';
  if (month === 12 || month === 1 || month === 2 || month === 3) {
    return 'warm-humid';
  }
  return 'dry-sunny';
}

export function convertTemp(tempC: number, unit: TemperatureUnit): number {
  if (!Number.isFinite(tempC)) return 0;
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export function formatTemp(tempC: number, unit: TemperatureUnit): string {
  return `${convertTemp(tempC, unit)}°${unit}`;
}

export function getClimateForecast(
  destinationId: string,
  dateInput?: string | Date
): RegionalClimateForecast {
  const regionId = resolvePrimaryClimateRegion(destinationId);
  const baseline = REGION_BASELINES[regionId];
  const season = resolveSeasonForDate(dateInput);

  let tempShiftC = 0;
  let humidityShift = 0;
  let rainBoost = 0;
  let sunshineShift = 0;

  if (season === 'long-rains') {
    tempShiftC = -2;
    humidityShift = 10;
    rainBoost = 25;
    sunshineShift = -1.8;
  } else if (season === 'short-rains') {
    tempShiftC = -1;
    humidityShift = 6;
    rainBoost = 15;
    sunshineShift = -0.8;
  } else if (season === 'warm-humid') {
    tempShiftC = 1;
    humidityShift = 2;
    rainBoost = 0;
    sunshineShift = 0.4;
  } else {
    tempShiftC = 0;
    humidityShift = -4;
    rainBoost = -5;
    sunshineShift = 0.6;
  }

  const highC = baseline.baseHighC + tempShiftC;
  const lowC = baseline.baseLowC + Math.max(-1, Math.min(1, tempShiftC));
  const currentTempC = Math.round(highC - 1);
  const humidityPct = Math.max(30, Math.min(90, baseline.baseHumidityPct + humidityShift));
  const sunshineHours = Number(
    Math.max(5.5, Math.min(10.5, baseline.sunshineHours + sunshineShift)).toFixed(1)
  );

  const outlook: ForecastDayItem[] = baseline.outlookPattern.map((step, index) => ({
    dayOffset: index,
    condition:
      season === 'long-rains' && index % 2 === 1
        ? 'scattered-showers'
        : step.condition,
    highC: highC + step.highOffset,
    lowC: lowC + step.lowOffset,
    rainChancePct: Math.max(5, Math.min(75, step.rainChancePct + rainBoost)),
  }));

  return {
    destinationId,
    regionId,
    elevationMeters: baseline.elevationMeters,
    season,
    condition: outlook[0]?.condition ?? 'clear',
    currentTempC,
    highC,
    lowC,
    humidityPct,
    windKmh: baseline.baseWindKmh,
    windDirection: baseline.windDirection,
    sunshineHours,
    waterTempC: baseline.waterTempC,
    outlook,
  };
}
