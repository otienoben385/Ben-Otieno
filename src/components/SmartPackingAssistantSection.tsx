import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Briefcase,
  Check,
  Download,
  Eye,
  HeartPulse,
  Luggage,
  MessageCircle,
  Plane,
  PlugZap,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Waves,
  X,
} from 'lucide-react';
import { TOUR_PACKAGES } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  PACKING_CHECKED_STORAGE_KEY,
  PACKING_CUSTOM_STORAGE_KEY,
  buildPackingWhatsAppMessage,
  buildSmartPackingPlan,
  downloadSmartPackingPdf,
  sanitizeCheckedPackingIds,
  sanitizeCustomPackingItems,
  type CustomPackingItem,
  type PackingCategoryId,
} from '../utils/packingAssistant';
import { buildConciergeWhatsAppUrl } from '../utils/travelLogic';

interface SmartPackingAssistantSectionProps {
  savedPackageIds: string[];
  travelDate: string;
  travelers: number;
  onToggleSavePackage: (pkgId: string) => void;
  onAskBenPacking: (prefilledMessage: string) => void;
  onProceedToBooking: () => void;
}

type CategoryFilter = PackingCategoryId | 'all';

const CATEGORY_ORDER: PackingCategoryId[] = [
  'health-medical',
  'power-adapters',
  'documents-money',
  'safari-clothing',
  'coast-gear',
];

function getInitialCheckedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PACKING_CHECKED_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeCheckedPackingIds(JSON.parse(raw));
  } catch {
    return [];
  }
}

function getInitialCustomItems(): CustomPackingItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PACKING_CUSTOM_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeCustomPackingItems(JSON.parse(raw));
  } catch {
    return [];
  }
}

function renderCategoryIcon(category: PackingCategoryId) {
  switch (category) {
    case 'health-medical':
      return <HeartPulse className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />;
    case 'power-adapters':
      return <PlugZap className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />;
    case 'documents-money':
      return <Briefcase className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />;
    case 'safari-clothing':
      return <Sun className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />;
    case 'coast-gear':
      return <Waves className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />;
  }
}

export function SmartPackingAssistantSection({
  savedPackageIds,
  travelDate,
  travelers,
  onToggleSavePackage,
  onAskBenPacking,
  onProceedToBooking,
}: SmartPackingAssistantSectionProps) {
  const { language, t } = useI18n();
  const copy = t.packing;

  const [checkedIds, setCheckedIds] = useState<string[]>(() =>
    getInitialCheckedIds()
  );
  const [customItems, setCustomItems] = useState<CustomPackingItem[]>(() =>
    getInitialCustomItems()
  );
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemCategory, setNewItemCategory] =
    useState<PackingCategoryId>('safari-clothing');
  const [pdfDownloaded, setPdfDownloaded] = useState(false);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);

  const plan = useMemo(
    () =>
      buildSmartPackingPlan({
        savedPackageIds,
        travelDate,
        checkedIds,
        customItems,
        language,
      }),
    [checkedIds, customItems, language, savedPackageIds, travelDate]
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PACKING_CHECKED_STORAGE_KEY,
        JSON.stringify(checkedIds)
      );
    } catch {
      // Ignore storage access errors
    }
  }, [checkedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PACKING_CUSTOM_STORAGE_KEY,
        JSON.stringify(customItems)
      );
    } catch {
      // Ignore storage access errors
    }
  }, [customItems]);

  const handleToggleItem = (itemId: string) => {
    setCheckedIds((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleResetPacked = () => {
    setCheckedIds([]);
  };

  const handleAddCustomItem = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = newItemTitle.trim();
    if (!trimmed) return;
    const item: CustomPackingItem = {
      id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmed.slice(0, 100),
      category: newItemCategory,
    };
    setCustomItems((prev) => [...prev, item]);
    setNewItemTitle('');
    if (activeCategory !== 'all' && activeCategory !== newItemCategory) {
      setActiveCategory('all');
    }
  };

  const handleRemoveCustomItem = (id: string) => {
    setCustomItems((prev) => prev.filter((item) => item.id !== id));
    setCheckedIds((prev) => prev.filter((cid) => cid !== id));
  };

  const handlePrintChecklist = () => {
    if (typeof window === 'undefined') return;
    document.body.classList.add('printing-packing-sheet');
    const cleanup = () => {
      document.body.classList.remove('printing-packing-sheet');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    window.setTimeout(cleanup, 1200);
  };

  const handleDownloadPdf = () => {
    downloadSmartPackingPdf({
      plan,
      language,
      travelers,
      travelDate,
    });
    setPdfDownloaded(true);
    window.setTimeout(() => setPdfDownloaded(false), 3200);
  };

  const savedTitlesText = plan.profile.selectedPackages
    .map((pkg) => t.packages.items[pkg.id]?.title ?? pkg.title)
    .join(', ');

  const whatsappMessage = buildPackingWhatsAppMessage({
    language,
    plan,
    travelers,
    travelDate,
  });
  const whatsappUrl = buildConciergeWhatsAppUrl(whatsappMessage);

  const visibleItems =
    activeCategory === 'all'
      ? plan.items
      : plan.items.filter((item) => item.category === activeCategory);

  const advisories = [
    {
      id: 'malaria',
      icon: <HeartPulse className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />,
      title: copy.advisoryShortSummaries.malariaTitle,
      body:
        plan.profile.malariaRiskLevel === 'high-coastal-lowland'
          ? copy.advisoryValues.malariaHighCoast
          : copy.advisoryValues.malariaSafari,
    },
    {
      id: 'plugs',
      icon: <PlugZap className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />,
      title: copy.advisoryShortSummaries.plugsTitle,
      body: copy.advisoryValues.plugs,
    },
    {
      id: 'luggage',
      icon: <Luggage className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />,
      title: copy.advisoryShortSummaries.luggageTitle,
      body: plan.profile.requiresBushFlight15Kg
        ? copy.advisoryValues.luggage15Kg
        : copy.advisoryValues.luggageStandard,
    },
    {
      id: 'visas',
      icon: <ShieldCheck className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />,
      title: copy.advisoryShortSummaries.visasTitle,
      body: plan.profile.requiresCrossBorderYellowFever
        ? copy.advisoryValues.visaCrossBorder
        : copy.advisoryValues.visaKenyaOnly,
    },
  ];

  return (
    <section
      id="packing"
      data-testid="smart-packing-section"
      className="scroll-mt-20 py-14 lg:py-20 bg-[#FAF8F5] border-t border-slate-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        {/* Print-only Branded Header */}
        <div className="hidden print:block pb-4 mb-5 border-b-2 border-[#0A1931]">
          <p className="text-xs font-semibold tracking-wide text-[#8A6608] uppercase">
            Cradle and Trails Tours · {copy.eyebrow}
          </p>
          <h1 className="font-display text-2xl font-bold text-[#0A1931] mt-1">
            {copy.heading}
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {plan.profile.isUsingDefaultPreview
              ? copy.previewTripsFallback
              : savedTitlesText}{' '}
            · {copy.perGuestLabel(travelers)}
            {travelDate ? ` · ${travelDate}` : ''}
          </p>
        </div>

        {/* Section Header + Printable Actions */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-slate-200 print:hidden">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
              {copy.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0A1931]">
              {copy.heading}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              data-testid="packing-print-preview-btn"
              onClick={() => setPrintPreviewOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0A1931] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Eye className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />
              <span>{copy.printPreviewBtn}</span>
            </button>
            <button
              type="button"
              data-testid="packing-print-btn"
              onClick={handlePrintChecklist}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0A1931] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />
              <span>{copy.printBtn}</span>
            </button>
            <button
              type="button"
              data-testid="packing-download-pdf-btn"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {pdfDownloaded ? (
                <>
                  <Check className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                  <span>{copy.downloadedBadge}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                  <span>{copy.downloadPdfBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Saved Trips Sync Status + Quick Destination Toggles */}
        <div className="mt-6 bg-white border border-slate-200 rounded-xl p-5 print:hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-start gap-2.5">
              <Sparkles
                className="w-4 h-4 text-[#8A6608] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p
                data-testid="packing-sync-banner"
                className="text-xs sm:text-sm font-medium text-[#0A1931]"
              >
                {plan.profile.isUsingDefaultPreview
                  ? copy.emptyPreviewBanner
                  : copy.savedSyncedBanner(savedTitlesText)}
              </p>
            </div>
            <span className="text-xs font-mono text-slate-600 whitespace-nowrap shrink-0 tabular-nums">
              {copy.perGuestLabel(travelers)}
              {travelDate ? ` · ${travelDate}` : ''}
            </span>
          </div>

          <div className="pt-4">
            <p className="text-xs font-semibold text-slate-500 mb-2.5">
              {copy.quickToggleHeading}
            </p>
            <div className="flex flex-wrap gap-2">
              {TOUR_PACKAGES.map((pkg) => {
                const isSaved = savedPackageIds.includes(pkg.id);
                const pkgTitle = t.packages.items[pkg.id]?.title ?? pkg.title;
                const pkgRegion =
                  t.packages.items[pkg.id]?.regionLabel ?? pkg.regionLabel;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    data-testid={`packing-toggle-pkg-${pkg.id}`}
                    aria-pressed={isSaved}
                    onClick={() => onToggleSavePackage(pkg.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-[#0A1931] text-white border-[#0A1931]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#8A6608] hover:text-[#0A1931]'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isSaved ? 'bg-[#D4AF37]' : 'bg-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{pkgTitle}</span>
                    <span
                      className={isSaved ? 'text-slate-300' : 'text-slate-400'}
                    >
                      · {pkgRegion}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Region-Specific Essentials & Advisories */}
        <div className="mt-6">
          <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">
            {copy.regionalBriefHeading}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {advisories.map((adv) => (
              <div
                key={adv.id}
                data-testid={`packing-advisory-${adv.id}`}
                className="bg-white border border-slate-200 rounded-xl p-4"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0A1931]">
                  {adv.icon}
                  <span>{adv.title}</span>
                </div>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  {adv.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Checklist Toolbar: Progress + Category Tabs + Custom Item Form */}
        <div className="mt-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200 space-y-5 print:hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0A1931] mb-2">
                  <span
                    data-testid="packing-progress-text"
                    className="tabular-nums"
                  >
                    {copy.progressLabel(
                      plan.packedCount,
                      plan.totalCount,
                      plan.progressPercent
                    )}
                  </span>
                  <span className="font-mono text-[#8A6608] tabular-nums">
                    {plan.progressPercent}%
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0A1931] transition-all duration-300"
                    style={{ width: `${plan.progressPercent}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetPacked}
                disabled={plan.packedCount === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shrink-0 self-start sm:self-center"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.resetPackedBtn}</span>
              </button>
            </div>

            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label={copy.heading}
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'all'}
                data-testid="packing-tab-all"
                onClick={() => setActiveCategory('all')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                  activeCategory === 'all'
                    ? 'bg-[#0A1931] text-white border-[#0A1931]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {copy.allCategoryLabel} ({plan.totalCount})
              </button>
              {CATEGORY_ORDER.map((catId) => {
                const counts = plan.categoryCounts[catId];
                if (counts.total === 0) return null;
                const isSelected = activeCategory === catId;
                return (
                  <button
                    key={catId}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    data-testid={`packing-tab-${catId}`}
                    onClick={() => setActiveCategory(catId)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                      isSelected
                        ? 'bg-[#0A1931] text-white border-[#0A1931]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span>
                      {copy.categories[catId]} ({counts.packed}/{counts.total})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Add Custom Item Form */}
            <form
              onSubmit={handleAddCustomItem}
              className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5"
            >
              <label htmlFor="packing-custom-input" className="sr-only">
                {copy.addCustomHeading}
              </label>
              <input
                id="packing-custom-input"
                data-testid="packing-custom-input"
                type="text"
                value={newItemTitle}
                onChange={(e) => setNewItemTitle(e.target.value)}
                maxLength={100}
                placeholder={copy.customInputPlaceholder}
                className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] placeholder:text-slate-400 focus:outline-none focus:border-[#0A1931] focus:bg-white"
              />
              <select
                aria-label={copy.customCategoryAria}
                data-testid="packing-custom-category"
                value={newItemCategory}
                onChange={(e) =>
                  setNewItemCategory(e.target.value as PackingCategoryId)
                }
                className="px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
              >
                {CATEGORY_ORDER.map((catId) => (
                  <option key={catId} value={catId}>
                    {copy.categories[catId]}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                data-testid="packing-add-custom-btn"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0A1931] bg-[#D4AF37] hover:bg-[#c49f2c] rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.addCustomBtn}</span>
              </button>
            </form>
          </div>

          {/* Checklist Items Grid */}
          <div className="divide-y divide-slate-100">
            {CATEGORY_ORDER.map((catId) => {
              const catItems = visibleItems.filter(
                (item) => item.category === catId
              );
              if (catItems.length === 0) return null;

              return (
                <div key={catId} className="p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      {renderCategoryIcon(catId)}
                      <h3 className="font-display text-lg font-semibold text-[#0A1931]">
                        {copy.categories[catId]}
                      </h3>
                    </div>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {plan.categoryCounts[catId].packed}/
                      {plan.categoryCounts[catId].total} {copy.packedUnit}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {catItems.map((item) => (
                      <div
                        key={item.id}
                        data-testid={`packing-item-${item.id}`}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors ${
                          item.checked
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={item.checked}
                          aria-label={item.title}
                          data-testid={`packing-checkbox-${item.id}`}
                          onClick={() => handleToggleItem(item.id)}
                          className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            item.checked
                              ? 'bg-[#0A1931] border-[#0A1931] text-[#D4AF37]'
                              : 'bg-white border-slate-300 hover:border-[#0A1931]'
                          }`}
                        >
                          {item.checked && (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleItem(item.id)}
                              className={`text-left text-sm font-semibold leading-snug cursor-pointer ${
                                item.checked
                                  ? 'line-through text-slate-500'
                                  : 'text-[#0A1931]'
                              }`}
                            >
                              {item.title}
                            </button>

                            {item.isCustom && (
                              <button
                                type="button"
                                aria-label={`${copy.removeCustomAria}: ${item.title}`}
                                data-testid={`packing-remove-${item.id}`}
                                onClick={() => handleRemoveCustomItem(item.id)}
                                className="p-1 text-slate-400 hover:text-rose-700 rounded transition-colors cursor-pointer shrink-0 print:hidden"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>

                          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                            {item.reason}
                          </p>

                          <p className="mt-1.5 text-[11px] font-medium text-[#8A6608]">
                            {item.regionTagLabel}
                            {item.mandatory ? ` · ${copy.essentialTag}` : ''}
                            {item.perGuest && travelers > 1
                              ? ` · ${copy.perGuestLabel(travelers)}`
                              : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Section Bottom Bar: Company Advisor Handoff + Booking CTA */}
          <div className="p-5 sm:p-6 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onAskBenPacking(whatsappMessage)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>{copy.askBenBtn}</span>
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[#0A1931] hover:text-[#8A6608] underline underline-offset-4 px-2 py-1"
              >
                WhatsApp Direct
              </a>
            </div>

            <button
              type="button"
              onClick={onProceedToBooking}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors cursor-pointer"
            >
              <Plane className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{copy.bookSavedBtn}</span>
            </button>
          </div>
        </div>

        {/* Print-only Footer */}
        <p className="hidden print:block mt-5 pt-3 border-t border-slate-300 text-[11px] text-slate-600">
          {copy.printDisclaimer}
        </p>

        {/* Interactive A4 Print-Friendly View Modal */}
        {printPreviewOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0A1931]/65 backdrop-blur-xs print:hidden"
            onClick={() => setPrintPreviewOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="packing-print-preview-title"
              data-testid="packing-print-preview-modal"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-2xl"
            >
              <div className="sticky top-0 z-10 px-6 py-4 bg-[#0A1931] text-white flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                    Cradle and Trails Tours · A4 Checklist
                  </p>
                  <h3
                    id="packing-print-preview-title"
                    className="font-display text-lg font-semibold"
                  >
                    {copy.printPreviewTitle}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {copy.printPreviewSubtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="packing-preview-download-btn"
                    onClick={handleDownloadPdf}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0A1931] bg-[#D4AF37] hover:bg-[#C39C28] rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copy.downloadPdfBtn}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="packing-preview-print-now-btn"
                    onClick={() => {
                      setPrintPreviewOpen(false);
                      handlePrintChecklist();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copy.printNowAction}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={copy.printPreviewClose}
                    onClick={() => setPrintPreviewOpen(false)}
                    className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6 bg-white text-[#0A1931]">
                <div className="pb-4 border-b-2 border-[#0A1931] flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h4 className="font-display text-2xl font-bold">
                      {copy.heading}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1">
                      {plan.profile.isUsingDefaultPreview
                        ? copy.previewTripsFallback
                        : savedTitlesText}{' '}
                      · {copy.perGuestLabel(travelers)}
                      {travelDate ? ` · ${travelDate}` : ''}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#8A6608] tabular-nums">
                    {plan.packedCount}/{plan.totalCount} {copy.packedUnit} ({plan.progressPercent}%)
                  </span>
                </div>

                {CATEGORY_ORDER.map((catId) => {
                  const catItems = plan.items.filter((i) => i.category === catId);
                  if (catItems.length === 0) return null;
                  return (
                    <div key={catId} className="space-y-2">
                      <h5 className="text-xs font-semibold uppercase tracking-wider text-[#8A6608] border-b border-slate-200 pb-1">
                        {copy.categories[catId]}
                      </h5>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                        {catItems.map((item) => (
                          <li key={item.id} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 w-3.5 h-3.5 border rounded-xs inline-flex items-center justify-center shrink-0 ${
                                item.checked
                                  ? 'bg-[#0A1931] border-[#0A1931] text-white'
                                  : 'border-slate-400'
                              }`}
                            >
                              {item.checked && <Check className="w-2.5 h-2.5" />}
                            </span>
                            <span className={item.checked ? 'line-through text-slate-500' : ''}>
                              <strong>{item.title}</strong> — {item.regionTagLabel}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}

                <p className="pt-4 border-t border-slate-200 text-[11px] text-slate-500">
                  {copy.printDisclaimer}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
