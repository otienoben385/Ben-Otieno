import {
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Sun,
  Thermometer,
  Waves,
  Wind,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  convertTemp,
  formatTemp,
  getClimateForecast,
  type TemperatureUnit,
  type WeatherConditionCode,
} from '../utils/weather';

interface ClimateForecastWidgetProps {
  destinationId: string;
  destinationName: string;
  travelDate?: string;
  unit: TemperatureUnit;
  onChangeUnit: (unit: TemperatureUnit) => void;
  variant?: 'full' | 'compact';
  testIdPrefix?: string;
}

function WeatherConditionIcon({
  condition,
  className = 'w-5 h-5',
}: {
  condition: WeatherConditionCode;
  className?: string;
}) {
  switch (condition) {
    case 'clear':
      return <Sun className={className} aria-hidden="true" />;
    case 'scattered-showers':
      return <CloudRain className={className} aria-hidden="true" />;
    case 'coastal-breeze':
      return <Wind className={className} aria-hidden="true" />;
    case 'partly-cloudy':
    default:
      return <CloudSun className={className} aria-hidden="true" />;
  }
}

export function ClimateForecastWidget({
  destinationId,
  destinationName,
  travelDate,
  unit,
  onChangeUnit,
  variant = 'full',
  testIdPrefix = 'climate',
}: ClimateForecastWidgetProps) {
  const { t } = useI18n();
  const copy = t.weather;
  const forecast = getClimateForecast(destinationId, travelDate);
  const regionCopy = copy.regions[forecast.regionId];
  const conditionLabel = copy.conditions[forecast.condition];
  const seasonLabel = copy.seasons[forecast.season];

  const isCompact = variant === 'compact';

  return (
    <aside
      aria-label={`${copy.eyebrow}: ${regionCopy.regionName}`}
      data-testid={`${testIdPrefix}-forecast-widget`}
      className={`rounded-2xl border border-slate-200 overflow-hidden bg-white ${
        isCompact ? '' : 'shadow-xs'
      }`}
    >
      {/* Top Navy Climate Header */}
      <div className="bg-[#0A1931] text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
            <span>{copy.eyebrow}</span>
            <span aria-hidden="true">·</span>
            <span>{destinationName}</span>
          </div>
          <h3
            data-testid={`${testIdPrefix}-region-name`}
            className="font-display text-lg sm:text-xl font-semibold text-white leading-snug text-balance"
          >
            {regionCopy.regionName}
          </h3>
          <p className="text-xs text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>{regionCopy.microclimate}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {forecast.elevationMeters} {copy.elevationUnit}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#D4AF37]">{seasonLabel}</span>
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/10 text-[#D4AF37] inline-flex items-center justify-center shrink-0">
              <WeatherConditionIcon condition={forecast.condition} className="w-5 h-5" />
            </div>
            <div>
              <div
                data-testid={`${testIdPrefix}-current-temp`}
                className="font-mono text-2xl font-semibold text-white tabular-nums leading-none"
              >
                {formatTemp(forecast.currentTempC, unit)}
              </div>
              <div className="text-[11px] text-slate-300 mt-1">{conditionLabel}</div>
            </div>
          </div>

          <div
            role="group"
            aria-label="Temperature unit"
            className="inline-flex p-0.5 bg-white/10 rounded-lg border border-white/15"
          >
            <button
              type="button"
              data-testid={`${testIdPrefix}-unit-c`}
              aria-pressed={unit === 'C'}
              onClick={() => onChangeUnit('C')}
              className={`px-2 py-1 text-xs font-mono font-semibold rounded-md transition-colors cursor-pointer ${
                unit === 'C'
                  ? 'bg-[#D4AF37] text-[#0A1931]'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              °C
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-unit-f`}
              aria-pressed={unit === 'F'}
              onClick={() => onChangeUnit('F')}
              className={`px-2 py-1 text-xs font-mono font-semibold rounded-md transition-colors cursor-pointer ${
                unit === 'F'
                  ? 'bg-[#D4AF37] text-[#0A1931]'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              °F
            </button>
          </div>
        </div>
      </div>

      {/* Metrics + 4-Day Forecast Grid */}
      <div
        className={`p-5 grid grid-cols-1 ${
          isCompact ? 'gap-4' : 'lg:grid-cols-12 gap-5'
        } items-start`}
      >
        {/* Current Climate Metrics + Packing Note */}
        <div className={`${isCompact ? '' : 'lg:col-span-6'} space-y-3.5`}>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <dt className="flex items-center gap-1 text-[11px] text-slate-500">
                <Thermometer className="w-3 h-3 text-[#8A6608] shrink-0" aria-hidden="true" />
                <span className="truncate">{copy.highLowLabel}</span>
              </dt>
              <dd className="mt-1 font-mono text-xs sm:text-sm font-semibold text-[#0A1931] tabular-nums whitespace-nowrap">
                {convertTemp(forecast.highC, unit)}° / {convertTemp(forecast.lowC, unit)}°
              </dd>
            </div>

            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <dt className="flex items-center gap-1 text-[11px] text-slate-500">
                <Droplets className="w-3 h-3 text-[#8A6608] shrink-0" aria-hidden="true" />
                <span className="truncate">{copy.humidityLabel}</span>
              </dt>
              <dd className="mt-1 font-mono text-xs sm:text-sm font-semibold text-[#0A1931] tabular-nums whitespace-nowrap">
                {forecast.humidityPct}%
              </dd>
            </div>

            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <dt className="flex items-center gap-1 text-[11px] text-slate-500">
                <Wind className="w-3 h-3 text-[#8A6608] shrink-0" aria-hidden="true" />
                <span className="truncate">{copy.windLabel}</span>
              </dt>
              <dd className="mt-1 font-mono text-xs sm:text-sm font-semibold text-[#0A1931] tabular-nums whitespace-nowrap">
                {forecast.windKmh} km/h {forecast.windDirection}
              </dd>
            </div>

            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <dt className="flex items-center gap-1 text-[11px] text-slate-500">
                {forecast.waterTempC ? (
                  <Waves className="w-3 h-3 text-[#8A6608] shrink-0" aria-hidden="true" />
                ) : (
                  <Sun className="w-3 h-3 text-[#8A6608] shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">
                  {forecast.waterTempC ? copy.waterTempLabel : copy.sunshineLabel}
                </span>
              </dt>
              <dd className="mt-1 font-mono text-xs sm:text-sm font-semibold text-[#0A1931] tabular-nums whitespace-nowrap">
                {forecast.waterTempC
                  ? formatTemp(forecast.waterTempC, unit)
                  : `${forecast.sunshineHours} hrs`}
              </dd>
            </div>
          </dl>

          <div className="flex items-start gap-2.5 p-3 bg-amber-50/70 border border-[#D4AF37]/40 rounded-lg">
            <Compass className="w-4 h-4 text-[#8A6608] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold text-[#0A1931]">
                {copy.packingTipLabel}:{' '}
              </span>
              {regionCopy.packingTip}
            </p>
          </div>
        </div>

        {/* 4-Day Regional Outlook */}
        <div className={`${isCompact ? '' : 'lg:col-span-6'} space-y-2.5`}>
          <p className="text-xs font-semibold text-[#0A1931]">{copy.outlookLabel}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {forecast.outlook.map((day, index) => (
              <div
                key={day.dayOffset}
                className={`p-3 rounded-xl border text-center space-y-1.5 ${
                  index === 0
                    ? 'bg-white border-[#0A1931]/30'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <p className="text-[11px] font-semibold text-slate-600">
                  {copy.dayLabels[index] ?? `+${index}d`}
                </p>
                <div className="flex justify-center text-[#8A6608]">
                  <WeatherConditionIcon condition={day.condition} className="w-4 h-4" />
                </div>
                <p className="font-mono text-xs font-semibold text-[#0A1931] tabular-nums whitespace-nowrap">
                  {convertTemp(day.highC, unit)}° / {convertTemp(day.lowC, unit)}°
                </p>
                <p className="text-[10px] text-slate-500 tabular-nums">
                  {copy.rainChanceShort(day.rainChancePct)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
