import { ArrowRight, Search, Sparkles } from 'lucide-react';
import { HERO_IMAGE, type PackageCategory } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import type { PackageFilterCriteria } from '../utils/travelLogic';
import { EditorialImage } from './EditorialImage';

interface HeroSectionProps {
  criteria: PackageFilterCriteria;
  onUpdateCriteria: (patch: Partial<PackageFilterCriteria>) => void;
  onSearchSubmit: () => void;
}

export function HeroSection({
  criteria,
  onUpdateCriteria,
  onSearchSubmit,
}: HeroSectionProps) {
  const { t } = useI18n();
  const copy = t.hero;

  return (
    <section id="home" className="scroll-mt-20 pt-4 sm:pt-6 pb-10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        {/* Dominant 16:9 East African safari visual carrier */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#0A1931] min-h-[430px] sm:min-h-[480px] lg:h-[540px] flex items-end">
          <div className="absolute inset-0">
            <EditorialImage
              src={HERO_IMAGE}
              alt="Open-top 4x4 safari Land Cruiser crossing golden Maasai Mara savanna at sunrise beneath acacia trees"
              titleFallback="Cradle and Trails Tours — Maasai Mara & Serengeti"
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0A1931]/95 via-[#0A1931]/65 to-[#0A1931]/25"
            />
          </div>

          <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12 max-w-3xl">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#D4AF37] mb-2.5">
              {copy.eyebrow}
            </p>
            <h1 className="font-display font-semibold text-white tracking-tight leading-[1.1] text-balance mb-3.5 text-[2rem] sm:text-[2.75rem] lg:text-[3.5rem]">
              {copy.titleLine1}
              <br />
              {copy.titleLine2}
            </h1>
            <p className="text-sm sm:text-lg text-slate-100 leading-relaxed max-w-2xl mb-6">
              {copy.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#book"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#0A1931] bg-[#D4AF37] hover:bg-[#C39C28] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>{copy.ctaBook}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#packages"
                className="inline-flex items-center px-5 py-3 text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/30 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {copy.ctaExplore}
              </a>
              <a
                href="#ai-agent"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-[#D4AF37] bg-[#0A1931]/70 hover:bg-[#0A1931] border border-[#D4AF37]/50 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>{t.nav.aiAgent}</span>
              </a>
              <span className="text-xs text-slate-200 ml-1">
                {copy.paymentsNote}
              </span>
            </div>
          </div>
        </div>

        {/* Full-width 4-column interactive safari finder strip */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
          aria-label={copy.finderAriaLabel}
          className="mt-5 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
        >
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="finder-category"
              className="text-xs font-medium text-slate-600"
            >
              {copy.experienceTypeLabel}
            </label>
            <select
              id="finder-category"
              value={criteria.category}
              onChange={(e) =>
                onUpdateCriteria({
                  category: e.target.value as PackageCategory | 'All',
                })
              }
              className="h-10 px-3 text-sm text-[#0A1931] bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931]"
            >
              <option value="All">{copy.allExperiences}</option>
              <option value="Bush & Safari">{copy.bushSafari}</option>
              <option value="Coast & Beach">{copy.coastBeach}</option>
              <option value="Combo & Seasonal">{copy.comboSeasonal}</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="finder-duration"
              className="text-xs font-medium text-slate-600"
            >
              {copy.tripLengthLabel}
            </label>
            <select
              id="finder-duration"
              value={criteria.maxDays === null ? 'any' : String(criteria.maxDays)}
              onChange={(e) =>
                onUpdateCriteria({
                  maxDays: e.target.value === 'any' ? null : Number(e.target.value),
                })
              }
              className="h-10 px-3 text-sm text-[#0A1931] bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931]"
            >
              <option value="any">{copy.anyLength}</option>
              <option value="4">{copy.shortEscape}</option>
              <option value="6">{copy.midLength}</option>
              <option value="8">{copy.fullCircuit}</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label
              htmlFor="finder-query"
              className="text-xs font-medium text-slate-600"
            >
              {copy.searchLabel}
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="finder-query"
                  type="text"
                  value={criteria.query}
                  onChange={(e) => onUpdateCriteria({ query: e.target.value })}
                  placeholder={copy.searchPlaceholder}
                  className="w-full h-10 pl-9 pr-3 text-sm text-[#0A1931] bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:border-[#0A1931]"
                />
              </div>
              <button
                type="submit"
                className="h-10 px-5 text-sm font-medium text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1931]"
              >
                {copy.findSafaris}
              </button>
            </div>
          </div>
        </form>

        {/* Clean unboxed trust credentials */}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
          {copy.trustCredentials.map((cred, index) => (
            <span key={cred} className="inline-flex items-center gap-3">
              <span>{cred}</span>
              {index < copy.trustCredentials.length - 1 && (
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
