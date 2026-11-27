import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, MapPin, Plus, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  OPTIONAL_ADD_ONS,
  calculateOptionalAddOnsEstimate,
  filterOptionalAddOns,
  formatAddOnPriceRange,
  type AddOnRegion,
} from '../utils/optionalAddOns';
import { formatCurrency, type CurrencyCode } from '../utils/travelLogic';

interface OptionalAddOnsCatalogProps {
  currency: CurrencyCode;
  travelers: number;
  selectedAddOnIds: string[];
  onToggleAddOn: (addOnId: string) => void;
  onClearAddOns: () => void;
  onApplyToBooking: () => void;
}

export function OptionalAddOnsCatalog({
  currency,
  travelers,
  selectedAddOnIds,
  onToggleAddOn,
  onClearAddOns,
  onApplyToBooking,
}: OptionalAddOnsCatalogProps) {
  const { t } = useI18n();
  const copy = t.packages.addOns;
  const [regionFilter, setRegionFilter] = useState<AddOnRegion | 'all'>('all');

  const visibleItems = useMemo(
    () => filterOptionalAddOns(OPTIONAL_ADD_ONS, regionFilter),
    [regionFilter]
  );

  const selectedSummary = useMemo(
    () => calculateOptionalAddOnsEstimate(selectedAddOnIds, travelers),
    [selectedAddOnIds, travelers]
  );

  const filterTabs: Array<{ value: AddOnRegion | 'all'; label: string }> = [
    { value: 'all', label: copy.tabs.all },
    { value: 'kenya', label: copy.tabs.kenya },
    { value: 'tanzania-zanzibar', label: copy.tabs['tanzania-zanzibar'] },
  ];

  return (
    <div
      id="optional-add-ons"
      data-testid="optional-addons-menu"
      className="mt-14 pt-12 border-t border-slate-200 scroll-mt-24"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
            {copy.eyebrow}
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0A1931] text-balance">
            {copy.heading}
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
            {copy.subtitle}
          </p>
          <p className="mt-1.5 text-[11px] font-medium text-slate-500">
            {copy.nonResidentNote}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={copy.filterAria}
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start lg:self-auto"
        >
          {filterTabs.map((tab) => {
            const isActive = regionFilter === tab.value;
            return (
              <button
                key={tab.value}
                role="tab"
                type="button"
                aria-selected={isActive}
                data-testid={`addons-filter-${tab.value}`}
                onClick={() => setRegionFilter(tab.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

      {/* Desktop Structured Catalog Menu */}
      <div className="mt-6 hidden md:block bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="py-3 px-4">{copy.activityCol}</th>
              <th className="py-3 px-4">{copy.locationCol}</th>
              <th className="py-3 px-4 whitespace-nowrap">{copy.priceCol}</th>
              <th className="py-3 px-4">{copy.notesCol}</th>
              <th className="py-3 px-4 text-right whitespace-nowrap" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleItems.map((item) => {
              const itemCopy = copy.items[item.id];
              const isSelected = selectedAddOnIds.includes(item.id);
              const priceLabel = formatAddOnPriceRange(
                item.minPriceUsd,
                item.maxPriceUsd,
                currency
              );

              return (
                <tr
                  key={item.id}
                  data-testid={`addon-row-${item.id}`}
                  className={`transition-colors ${
                    isSelected ? 'bg-amber-50/40' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <td className="py-3.5 px-4 align-top">
                    <span className="text-sm font-semibold text-[#0A1931] block">
                      {itemCopy?.activity ?? item.activity}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8A6608]">
                      <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{itemCopy?.location ?? item.location}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4 align-top whitespace-nowrap">
                    <span className="font-mono text-sm font-semibold text-[#0A1931] tabular-nums">
                      {priceLabel}
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      {copy.perGuestSuffix}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 align-top max-w-md">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {itemCopy?.notes ?? item.notes}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                    <button
                      type="button"
                      data-testid={`toggle-addon-${item.id}`}
                      aria-pressed={isSelected}
                      onClick={() => onToggleAddOn(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0A1931] border-[#0A1931] text-white'
                          : 'bg-white border-slate-200 text-[#0A1931] hover:border-[#0A1931]'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{copy.addedBtn}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{copy.addBtn}</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="mt-6 grid grid-cols-1 gap-3 md:hidden">
        {visibleItems.map((item) => {
          const itemCopy = copy.items[item.id];
          const isSelected = selectedAddOnIds.includes(item.id);
          const priceLabel = formatAddOnPriceRange(
            item.minPriceUsd,
            item.maxPriceUsd,
            currency
          );

          return (
            <div
              key={item.id}
              data-testid={`addon-card-${item.id}`}
              className={`p-4 rounded-xl border transition-colors space-y-2.5 ${
                isSelected
                  ? 'bg-amber-50/40 border-[#0A1931]'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#8A6608]">
                    {itemCopy?.location ?? item.location}
                  </p>
                  <h4 className="text-sm font-semibold text-[#0A1931] mt-0.5">
                    {itemCopy?.activity ?? item.activity}
                  </h4>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono text-sm font-semibold text-[#0A1931] tabular-nums">
                    {priceLabel}
                  </span>
                  <span className="block text-[11px] text-slate-500">
                    {copy.perGuestSuffix}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {itemCopy?.notes ?? item.notes}
              </p>

              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => onToggleAddOn(item.id)}
                className={`w-full py-2 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#0A1931] border-[#0A1931] text-white'
                    : 'bg-slate-50 border-slate-200 text-[#0A1931]'
                }`}
              >
                {isSelected ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copy.addedBtn}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copy.addBtn}</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Selected Add-Ons Summary Banner */}
      {selectedSummary.selectedItems.length > 0 && (
        <div
          data-testid="selected-addons-summary"
          className="mt-5 p-4 sm:p-5 bg-[#FAF8F5] border border-[#0A1931]/25 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <Sparkles
              className="w-5 h-5 text-[#8A6608] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-[#0A1931]">
                {copy.selectedSummaryTitle(selectedSummary.selectedItems.length)}
              </p>
              <p className="text-xs font-mono text-slate-700 tabular-nums mt-0.5">
                {copy.selectedRangeLabel(
                  selectedSummary.minTotalUsd === selectedSummary.maxTotalUsd
                    ? formatCurrency(selectedSummary.minTotalUsd, currency)
                    : `${formatCurrency(selectedSummary.minTotalUsd, currency)} – ${formatCurrency(selectedSummary.maxTotalUsd, currency)}`
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClearAddOns}
              className="py-2 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              {copy.clearAddOnsBtn}
            </button>
            <button
              type="button"
              onClick={onApplyToBooking}
              className="py-2 px-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors cursor-pointer"
            >
              <span>{copy.bookWithAddOnsBtn}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
