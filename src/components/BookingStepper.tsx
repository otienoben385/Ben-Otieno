import { AlertCircle, Check } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { BookingStepId, BookingStepperState } from '../utils/bookingStepper';

interface BookingStepperProps {
  state: BookingStepperState;
  onSelectStep: (stepId: BookingStepId) => void;
}

export function BookingStepper({ state, onSelectStep }: BookingStepperProps) {
  const { t } = useI18n();
  const stepperCopy = t.booking.stepper;

  return (
    <div
      data-testid="booking-stepper"
      className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 sm:px-6 sm:py-5 mb-8 lg:mb-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs font-semibold text-[#8A6608] tracking-wide">
          {stepperCopy.navAria}
        </p>
        <p
          data-testid="booking-stepper-progress-text"
          className="text-xs font-medium text-slate-600 tabular-nums"
        >
          {stepperCopy.progressLabel(
            state.activeStepNumber,
            state.totalSteps,
            state.progressPercent
          )}
        </p>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={state.progressPercent}
        aria-label={stepperCopy.completedSummary(state.progressPercent)}
        className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden mb-3.5 sm:mb-4"
      >
        <div
          className={`h-full w-full origin-left transition-transform duration-200 ${
            state.progressPercent === 100 ? 'bg-[#15803D]' : 'bg-[#0A1931]'
          }`}
          style={{ transform: `scaleX(${state.progressPercent / 100})` }}
        />
      </div>

      <nav aria-label={stepperCopy.navAria}>
        <ol className="grid grid-cols-3 gap-2 sm:gap-4">
          {state.steps.map((step) => {
            const stepText = stepperCopy.steps[step.id];
            const isCurrent = step.status === 'current';
            const isCompleted = step.status === 'completed';
            const isAttention = step.status === 'attention';

            const containerClasses = isCurrent
              ? 'bg-white border-[#0A1931]/25 text-[#0A1931]'
              : isCompleted
                ? 'bg-white/80 border-[#15803D]/30 text-[#0A1931] hover:border-[#15803D]/60'
                : isAttention
                  ? 'bg-rose-50/70 border-rose-300 text-[#0A1931]'
                  : 'bg-transparent border-slate-200/70 text-slate-500 hover:bg-white/60 hover:border-slate-200';

            const circleClasses = isCompleted
              ? 'bg-[#15803D] text-white'
              : isAttention
                ? 'bg-rose-600 text-white'
                : isCurrent
                  ? 'bg-[#0A1931] text-[#D4AF37]'
                  : 'bg-white border border-slate-300 text-slate-500';

            const statusTextClasses = isCompleted
              ? 'text-[#15803D]'
              : isAttention
                ? 'text-rose-700'
                : isCurrent
                  ? 'text-[#8A6608]'
                  : 'text-slate-400';

            return (
              <li key={step.id} className="min-w-0">
                <button
                  type="button"
                  data-testid={`booking-step-${step.id}`}
                  data-step-status={step.status}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => onSelectStep(step.id)}
                  className={`w-full min-h-[44px] px-2 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left gap-1.5 sm:gap-3 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1931] ${containerClasses}`}
                >
                  <span
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold tabular-nums transition-colors ${circleClasses}`}
                  >
                    {isCompleted ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : isAttention ? (
                      <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      step.number
                    )}
                  </span>

                  <span className="min-w-0 w-full sm:w-auto sm:flex-1">
                    <span className="flex items-center justify-center sm:justify-start gap-1.5 min-w-0">
                      <span className="text-[11px] sm:text-sm font-semibold text-[#0A1931] whitespace-nowrap sm:truncate">
                        {stepText.title}
                      </span>
                      <span
                        className={`hidden md:inline text-[11px] font-medium whitespace-nowrap ${statusTextClasses}`}
                      >
                        <span aria-hidden="true">· </span>
                        {stepperCopy.statusLabels[step.status]}
                      </span>
                    </span>
                    <span className="hidden sm:block text-xs text-slate-500 truncate mt-0.5">
                      {stepText.subtitle}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
