import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Compass,
  FileText,
  X,
} from 'lucide-react';
import { FOUNDER_IMAGE } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  BLOG_ARTICLES,
  filterBlogArticles,
  formatBlogPublishedDate,
  type BlogArticle,
  type BlogCategory,
} from '../utils/blogArticles';
import type { BrochureTarget } from '../utils/packageBrochure';
import { EditorialImage } from './EditorialImage';

interface BlogSectionProps {
  onSelectPackageFromBlog: (packageId: string, packageLabel: string) => void;
  onOpenBrochureFromBlog: (target: BrochureTarget) => void;
}

export function BlogSection({
  onSelectPackageFromBlog,
  onOpenBrochureFromBlog,
}: BlogSectionProps) {
  const { language, t } = useI18n();
  const copy = t.blog;

  const [activeCategory, setActiveCategory] = useState<BlogCategory>('all');
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);

  const visibleArticles = useMemo(
    () => filterBlogArticles(BLOG_ARTICLES, activeCategory),
    [activeCategory]
  );

  useEffect(() => {
    if (!activeArticle) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveArticle(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeArticle]);

  const filterTabs: Array<{ value: BlogCategory; label: string }> = [
    { value: 'all', label: copy.tabs.all },
    { value: 'wildlife', label: copy.tabs.wildlife },
    { value: 'borders', label: copy.tabs.borders },
    { value: 'coast', label: copy.tabs.coast },
  ];

  const activeCopy = activeArticle ? copy.articles[activeArticle.id] : null;

  return (
    <section
      id="blog"
      data-testid="blog-section"
      className="scroll-mt-20 py-14 lg:py-20 bg-white border-t border-slate-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
              {copy.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0A1931] text-balance">
              {copy.heading}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={copy.filterAria}
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start lg:self-auto"
          >
            {filterTabs.map((tab) => {
              const isActive = activeCategory === tab.value;
              return (
                <button
                  key={tab.value}
                  role="tab"
                  type="button"
                  data-testid={`blog-filter-${tab.value}`}
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.value)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A1931] ${
                    isActive
                      ? 'bg-white text-[#0A1931] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A1931]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          data-testid="blog-grid"
          className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {visibleArticles.map((article) => {
            const loc = copy.articles[article.id];
            if (!loc) return null;
            const categoryLabel = copy.categoryLabels[article.category];
            const dateLabel = formatBlogPublishedDate(
              article.publishedIso,
              language
            );

            return (
              <article
                key={article.id}
                data-testid={`blog-card-${article.id}`}
                className="flex flex-col bg-[#FAF8F5] border border-slate-200 rounded-2xl overflow-hidden transition-colors hover:border-slate-300"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
                  <EditorialImage
                    src={article.image}
                    alt={article.imageAlt}
                    titleFallback={loc.title}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </div>

                <div className="flex-1 p-6 flex flex-col justify-between gap-5">
                  <div>
                    {/* Zero-pill unboxed metadata */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-[#8A6608]">
                        {categoryLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{dateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {article.readMinutes} {copy.minReadSuffix}
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0A1931] leading-snug mb-2">
                      {loc.title}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {loc.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <img
                        src={FOUNDER_IMAGE}
                        alt={article.authorName}
                        className="w-7 h-7 rounded-full object-cover object-top border border-[#D4AF37] bg-white shrink-0"
                      />
                      <span className="text-xs font-medium text-[#0A1931]">
                        {article.authorName}
                      </span>
                    </div>

                    <button
                      type="button"
                      data-testid={`blog-read-${article.id}`}
                      onClick={() => setActiveArticle(article)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{copy.readArticleBtn}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && activeCopy && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0A1931]/70 backdrop-blur-xs"
          onClick={() => setActiveArticle(null)}
        >
          <article
            role="dialog"
            aria-modal="true"
            aria-labelledby="blog-reader-title"
            data-testid="blog-reader-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[92vh] flex flex-col bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-white border-b border-slate-200 shrink-0">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#8A6608]">
                  {copy.categoryLabels[activeArticle.category]} ·{' '}
                  {formatBlogPublishedDate(activeArticle.publishedIso, language)}{' '}
                  · {activeArticle.readMinutes} {copy.minReadSuffix}
                </p>
                <h3
                  id="blog-reader-title"
                  className="font-display text-xl sm:text-2xl font-semibold text-[#0A1931] leading-snug mt-0.5"
                >
                  {activeCopy.title}
                </h3>
              </div>

              <button
                type="button"
                data-testid="blog-reader-close"
                onClick={() => setActiveArticle(null)}
                aria-label={copy.closeAria}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-[#0A1931] hover:bg-slate-100 shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                <EditorialImage
                  src={activeArticle.image}
                  alt={activeArticle.imageAlt}
                  titleFallback={activeCopy.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <img
                  src={FOUNDER_IMAGE}
                  alt={activeArticle.authorName}
                  className="w-10 h-10 rounded-full object-cover object-top border border-[#D4AF37] bg-white shrink-0"
                />
                <div>
                  <p className="text-sm font-semibold text-[#0A1931]">
                    {activeArticle.authorName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t.about.founderRole}
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
                {activeCopy.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="p-5 bg-[#FAF8F5] border border-slate-200 rounded-xl space-y-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#0A1931]">
                  {copy.takeawaysTitle}
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                  {activeCopy.takeaways.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <Check
                        className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <span className="text-xs font-medium text-slate-600">
                {activeCopy.relatedLabel}
              </span>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  data-testid="blog-reader-pdf-btn"
                  onClick={() => {
                    const pkgId = activeArticle.recommendedPackageId;
                    setActiveArticle(null);
                    onOpenBrochureFromBlog({ kind: 'standard', pkgId });
                  }}
                  className="px-3.5 py-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A1931] bg-white border border-slate-300 hover:border-[#0A1931] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
                  <span>{copy.brochureBtn}</span>
                </button>

                <button
                  type="button"
                  data-testid="blog-reader-book-btn"
                  onClick={() => {
                    const pkgId = activeArticle.recommendedPackageId;
                    const label = activeCopy.title;
                    setActiveArticle(null);
                    onSelectPackageFromBlog(pkgId, label);
                  }}
                  className="px-4 py-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A1931] bg-[#D4AF37] hover:bg-[#C39C28] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.bookRouteBtn}</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
