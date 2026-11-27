import { useState } from 'react';
import { CalendarDays, CheckCircle2 } from 'lucide-react';
import { BOOKED_DATES_BY_MONTH } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import { buildCalendarMonth } from '../utils/travelLogic';

interface AvailabilityCalendarSectionProps {
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  onReserveSelectedDate: () => void;
}

export function AvailabilityCalendarSection({
  selectedDate,
  onSelectDate,
  onReserveSelectedDate,
}: AvailabilityCalendarSectionProps) {
  const { t } = useI18n();
  const copy = t.calendar;

  const months = [
    { key: '2026-12' as const, label: copy.monthLabels['2026-12'], year: 2026, month: 12 },
    { key: '2027-01' as const, label: copy.monthLabels['2027-01'], year: 2027, month: 1 },
  ];

  const [activeMonthIndex, setActiveMonthIndex] = useState<number>(0);
  const currentMonth = months[activeMonthIndex];
  const bookedDates = BOOKED_DATES_BY_MONTH[currentMonth.key] ?? [];
  const days = buildCalendarMonth(
    currentMonth.year,
    currentMonth.month,
    bookedDates
  );
  const leadingEmptyCells = days.length > 0 ? days[0]!.weekdayIndex : 0;

  return (
    <section
      id="calendar"
      className="scroll-mt-20 py-14 lg:py-16 bg-slate-50 border-t border-slate-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
              {copy.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0A1931] text-balance">
              {copy.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mt-3">
              {copy.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 pt-1">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-3.5 h-3.5 rounded bg-emerald-100 border border-emerald-400"
              />
              <span>{copy.available}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-3.5 h-3.5 rounded bg-rose-100 border border-rose-300"
              />
              <span>{copy.booked}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-3.5 h-3.5 rounded bg-[#D4AF37] border border-[#8A6608]"
              />
              <span>{copy.selected}</span>
            </span>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-500">
                {copy.selectedDeparture}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.syncedNote}</span>
              </span>
            </div>
            <div
              data-testid="calendar-selected-date"
              className="font-mono text-xl font-semibold text-[#0A1931] tabular-nums flex items-center gap-2"
            >
              <CalendarDays className="w-5 h-5 text-[#8A6608]" aria-hidden="true" />
              <span>{selectedDate || copy.chooseOpenDate}</span>
            </div>
            <button
              type="button"
              onClick={onReserveSelectedDate}
              className="w-full py-2.5 px-4 text-sm font-semibold text-[#0A1931] bg-[#D4AF37] hover:bg-[#C39C28] rounded-lg transition-colors cursor-pointer"
            >
              {copy.reserveDateBtn}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 mb-4">
            <h3 className="font-display text-xl font-semibold text-[#0A1931]">
              {currentMonth.label}
            </h3>

            <div
              role="tablist"
              aria-label={copy.heading}
              className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg"
            >
              {months.map((m, idx) => (
                <button
                  key={m.key}
                  role="tab"
                  type="button"
                  aria-selected={activeMonthIndex === idx}
                  onClick={() => setActiveMonthIndex(idx)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    activeMonthIndex === idx
                      ? 'bg-white text-[#0A1931] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A1931]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
            {copy.weekdays.map((dayName) => (
              <div key={dayName} className="py-1">
                {dayName}
              </div>
            ))}
          </div>

          <div
            data-testid="calendar-grid"
            className="grid grid-cols-7 gap-1.5 sm:gap-2"
          >
            {Array.from({ length: leadingEmptyCells }).map((_, idx) => (
              <div key={`pad-${idx}`} aria-hidden="true" className="h-10 sm:h-12" />
            ))}

            {days.map((day) => {
              const isBooked = day.status === 'booked';
              const isSelected = selectedDate === day.dateStr;

              return (
                <button
                  key={day.dateStr}
                  type="button"
                  disabled={isBooked}
                  aria-pressed={isSelected}
                  aria-label={
                    isBooked
                      ? `${day.dateStr} ${copy.fullyBookedAria}`
                      : `${copy.selectDateAria} ${day.dateStr}`
                  }
                  onClick={() => onSelectDate(day.dateStr)}
                  className={`h-10 sm:h-12 rounded-lg border text-xs sm:text-sm font-mono font-medium tabular-nums transition-colors flex flex-col items-center justify-center ${
                    isBooked
                      ? 'bg-rose-50 border-rose-200 text-rose-700 line-through opacity-75 cursor-not-allowed'
                      : isSelected
                        ? 'bg-[#D4AF37] border-[#8A6608] text-[#0A1931] font-semibold shadow-xs cursor-pointer'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-900 hover:bg-emerald-100 hover:border-emerald-400 cursor-pointer'
                  }`}
                >
                  <span>{day.dayNumber}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
