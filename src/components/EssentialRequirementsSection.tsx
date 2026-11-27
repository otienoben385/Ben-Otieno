import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, MessageCircle, RotateCcw } from 'lucide-react';
import {
  ESSENTIAL_REQUIREMENTS,
  type RequirementCategory,
  type RequirementScope,
} from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  buildRequirementsWhatsAppMessage,
  calculateReadinessSummary,
  filterRequirements,
} from '../utils/travelLogic';

const CHECKLIST_STORAGE_KEY = 'cradle_trails_req_checklist';

interface EssentialRequirementsSectionProps {
  travelers: number;
  travelDate: string;
  onAskBenRequirements: (prefilledMessage: string) => void;
  onProceedToBooking: () => void;
}

const SCOPE_OPTIONS: RequirementScope[] = ['all', 'kenya', 'cross-border'];
const CATEGORY_OPTIONS: Array<RequirementCategory | 'all'> = [
  'all',
  'documents',
  'health',
  'park-luggage',
  'packing',
];

export function EssentialRequirementsSection({
  travelers,
  travelDate,
  onAskBenRequirements,
  onProceedToBooking,
}: EssentialRequirementsSectionProps) {
  const { language, t } = useI18n();
  const copy = t.requirements;

  const [scope, setScope] = useState<RequirementScope>('all');
  const [category, setCategory] = useState<RequirementCategory | 'all'>('all');
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string')
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors in restricted frames.
    }
  }, [checkedIds]);

  const scopeFiltered = useMemo(
    () => filterRequirements(ESSENTIAL_REQUIREMENTS, scope, 'all'),
    [scope]
  );

  const visibleItems = useMemo(
    () => filterRequirements(ESSENTIAL_REQUIREMENTS, scope, category),
    [scope, category]
  );

  const readiness = useMemo(
    () => calculateReadinessSummary(scopeFiltered, checkedIds),
    [scopeFiltered, checkedIds]
  );

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAskBen = () => {
    const remainingTitles = readiness.remainingIds.map(
      (id) =>
        copy.items[id]?.title ??
        ESSENTIAL_REQUIREMENTS.find((req) => req.id === id)?.title ??
        id
    );
    const message = buildRequirementsWhatsAppMessage({
      language,
      scope,
      remainingTitles,
      travelers,
      travelDate,
    });
    onAskBenRequirements(message);
  };

  return (
    <section
      id="requirements"
      className="scroll-mt-20 bg-[#FAF8F5] border-y border-slate-200 py-16 lg:py-20"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-8">
        {/* Header & Route Scope Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
              {copy.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0A1931] text-balance">
              {copy.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2">
            <span className="text-xs font-medium text-slate-500">
              {copy.scopeLabel}
            </span>
            <div
              role="group"
              aria-label={copy.scopeLabel}
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg"
            >
              {SCOPE_OPTIONS.map((opt) => {
                const active = scope === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setScope(opt)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0A1931] text-white'
                        : 'text-slate-600 hover:text-[#0A1931] hover:bg-slate-50'
                    }`}
                  >
                    {copy.scopes[opt]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs + Live Readiness Counter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div
            role="tablist"
            aria-label={copy.heading}
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORY_OPTIONS.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0A1931] text-white border-[#0A1931]'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-[#0A1931]'
                  }`}
                >
                  {copy.categories[cat]}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            <div className="min-w-[200px] space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span
                  data-testid="requirements-progress-text"
                  className="font-mono tabular-nums font-semibold text-[#0A1931]"
                >
                  {copy.progressLabel(
                    readiness.completed,
                    readiness.total,
                    readiness.percent
                  )}
                </span>
              </div>
              <div
                className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden"
                aria-hidden="true"
              >
                <div
                  className={`h-full transition-all duration-200 ${
                    readiness.percent === 100 ? 'bg-[#15803D]' : 'bg-[#D4AF37]'
                  }`}
                  style={{ width: `${readiness.percent}%` }}
                />
              </div>
            </div>

            {checkedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCheckedIds([])}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0A1931] transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.resetChecklist}</span>
              </button>
            )}
          </div>
        </div>

        {/* 2-Column Editorial Checklist Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {visibleItems.map((item) => {
            const loc = copy.items[item.id];
            const title = loc?.title ?? item.title;
            const timingLabel = loc?.timingLabel ?? item.timingLabel;
            const summary = loc?.summary ?? item.summary;
            const isChecked = checkedIds.includes(item.id);

            return (
              <article
                key={item.id}
                className={`p-5 sm:p-6 rounded-xl border transition-colors ${
                  isChecked
                    ? 'bg-emerald-50/40 border-emerald-200'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    aria-label={`${copy.readyAriaPrefix} ${title}`}
                    onClick={() => toggleItem(item.id)}
                    className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1931] ${
                      isChecked
                        ? 'bg-[#15803D] border-[#15803D] text-white'
                        : 'bg-white border-slate-300 text-transparent hover:border-[#0A1931]'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                  </button>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span
                        className={
                          item.mandatory
                            ? 'font-semibold text-[#8A6608]'
                            : 'font-medium text-slate-600'
                        }
                      >
                        {item.mandatory ? copy.mandatoryTag : copy.recommendedTag}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{copy.scopeBadges[item.scope]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{timingLabel}</span>
                    </div>

                    <h3
                      className={`font-display text-lg font-semibold leading-snug ${
                        isChecked
                          ? 'text-[#0A1931]/80 line-through decoration-emerald-700/40'
                          : 'text-[#0A1931]'
                      }`}
                    >
                      {title}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {summary}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Direct Action Bar */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleAskBen}
            className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{copy.askBenButton(readiness.remainingIds.length)}</span>
          </button>

          <button
            type="button"
            onClick={onProceedToBooking}
            className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#0A1931] hover:bg-[#13294B] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>{copy.proceedToBooking}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
