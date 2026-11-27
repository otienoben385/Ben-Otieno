import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRightLeft,
  CalendarPlus,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  Mail,
  MessageCircle,
  Search,
  Trash2,
} from 'lucide-react';
import { TOUR_PACKAGES, WHATSAPP_NUMBER } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import type {
  AgentBudgetLevel,
  AgentCrmStage,
  AgentDispatchStatus,
  AgentWorkforceExecutionRecord,
} from '../server/safariAgentTypes';
import {
  CRM_STAGE_ORDER,
  DISPATCH_PICKUP_HUBS,
  DISPATCH_STATUS_ORDER,
  DISPATCH_VEHICLE_OPTIONS,
  buildDispatchBriefText,
  buildDispatchFromCrmLead,
  buildOwnerLeadAlertLinks,
  buildWorkforceQuickCrmLead,
  buildWorkforceQuickDispatch,
  computeWorkforceMetrics,
  downloadIcsEvent,
  downloadWorkforceCrmCsv,
  filterWorkforceRecords,
  type WorkforceFilterCategory,
} from '../utils/agenticWorkforce';
import { formatCurrency, type CurrencyCode } from '../utils/currency';
import type { RoomPreference } from '../utils/travelLogic';

interface AgentDeskCrmDispatchProps {
  records: AgentWorkforceExecutionRecord[];
  currency: CurrencyCode;
  defaultTravelers: number;
  defaultTravelDate: string;
  promoCode: string;
  defaultPackageId: string;
  initialPickupHint?: string;
  initialFlightHint?: string;
  onAddRecord: (record: AgentWorkforceExecutionRecord) => void;
  onUpdateStage: (recordId: string, stage: AgentCrmStage) => void;
  onUpdateDispatchStatus: (
    recordId: string,
    status: AgentDispatchStatus
  ) => void;
  onDeleteRecord: (recordId: string) => void;
  onClearAll: () => void;
  onOpenGoogleSheets?: () => void;
}

export function AgentDeskCrmDispatch({
  records,
  currency,
  defaultTravelers,
  defaultTravelDate,
  promoCode,
  defaultPackageId,
  initialPickupHint,
  initialFlightHint,
  onAddRecord,
  onUpdateStage,
  onUpdateDispatchStatus,
  onDeleteRecord,
  onClearAll,
  onOpenGoogleSheets,
}: AgentDeskCrmDispatchProps) {
  const { t } = useI18n();
  const copy = t.aiAgent;
  const crmCopy = copy.crmDesk;

  // Filter & Search State
  const [filterCategory, setFilterCategory] =
    useState<WorkforceFilterCategory>('all');
  const [filterStage, setFilterStage] = useState<'all' | AgentCrmStage>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // CRM Lead Logger State
  const [leadPkgId, setLeadPkgId] = useState<string>(defaultPackageId);
  const [leadGuestName, setLeadGuestName] = useState('');
  const [leadContact, setLeadContact] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadDepartureCity, setLeadDepartureCity] = useState('');
  const [leadBudgetLevel, setLeadBudgetLevel] =
    useState<AgentBudgetLevel>('mid-range');
  const [leadTravelDate, setLeadTravelDate] = useState(defaultTravelDate);
  const [leadTravelers, setLeadTravelers] = useState<number>(defaultTravelers);
  const [leadRooming, setLeadRooming] = useState<RoomPreference>('shared');
  const [leadStage, setLeadStage] = useState<AgentCrmStage>('quote_sent');
  const [leadArrival, setLeadArrival] = useState(initialFlightHint ?? '');
  const [leadNotes, setLeadNotes] = useState('');

  // 4x4 Dispatch Logger State
  const [dispatchPkgId, setDispatchPkgId] = useState<string>(defaultPackageId);
  const [dispatchGuestName, setDispatchGuestName] = useState('');
  const [dispatchDate, setDispatchDate] = useState(defaultTravelDate);
  const [dispatchTravelers, setDispatchTravelers] =
    useState<number>(defaultTravelers);
  const [dispatchPickupLoc, setDispatchPickupLoc] = useState(
    initialPickupHint || DISPATCH_PICKUP_HUBS[1]
  );
  const [dispatchPickupTime, setDispatchPickupTime] = useState('07:30');
  const [dispatchVehicle, setDispatchVehicle] = useState<string>(
    DISPATCH_VEHICLE_OPTIONS[0]
  );
  const [dispatchDriver, setDispatchDriver] = useState(
    'Senior KPSGA Safari Guide · Cradle and Trails Tours'
  );
  const [dispatchFlightRef, setDispatchFlightRef] = useState(
    initialFlightHint ?? ''
  );
  const [dispatchStatus, setDispatchStatus] =
    useState<AgentDispatchStatus>('scheduled');
  const [autoDownloadIcs, setAutoDownloadIcs] = useState(true);

  const metrics = useMemo(() => computeWorkforceMetrics(records), [records]);

  const filteredRecords = useMemo(
    () =>
      filterWorkforceRecords(records, {
        category: filterCategory,
        stage: filterStage,
        query: searchQuery,
      }),
    [records, filterCategory, filterStage, searchQuery]
  );

  // Live quote preview inside the CRM Lead Logger
  const liveLeadEstimate = useMemo(() => {
    const pkg =
      TOUR_PACKAGES.find((p) => p.id === leadPkgId) ?? TOUR_PACKAGES[0];
    const safeGuests = Math.max(1, Math.min(20, Math.round(leadTravelers || 2)));
    const base = pkg.priceUsd * safeGuests;
    const priv =
      leadRooming === 'private' ? pkg.privateUpgradePerGuestUsd * safeGuests : 0;
    const pre = base + priv;
    const isPromo = promoCode.trim().toUpperCase() === 'CRADLE10';
    const totalUsd = isPromo ? Math.round(pre * 0.9) : pre;
    const depositUsd = Math.round(totalUsd * 0.3);
    return { totalUsd, depositUsd, isPromo };
  }, [leadPkgId, leadTravelers, leadRooming, promoCode]);

  const handleCopyText = async (id: string, text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard blocked in restricted context
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const handleLeadSubmit = (e: FormEvent) => {
    e.preventDefault();
    const record = buildWorkforceQuickCrmLead({
      guestName: leadGuestName || 'Prospective Safari Guest',
      contact: leadContact || 'WhatsApp Inquiry',
      email: leadEmail || 'pending@guest.inquiry',
      packageId: leadPkgId,
      travelers: leadTravelers,
      roomPreference: leadRooming,
      travelDate: leadTravelDate || defaultTravelDate,
      currency,
      departureCity: leadDepartureCity || 'Nairobi / Mombasa',
      budgetLevel: leadBudgetLevel,
      arrivalFlight: leadArrival,
      promoCode,
      stage: leadStage,
      notes: leadNotes,
    });
    onAddRecord(record);
    setLeadGuestName('');
    setLeadContact('');
    setLeadEmail('');
    setLeadDepartureCity('');
    setLeadArrival('');
    setLeadNotes('');
  };

  const handleDispatchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const record = buildWorkforceQuickDispatch({
      packageId: dispatchPkgId,
      travelDate: dispatchDate || defaultTravelDate,
      travelers: dispatchTravelers,
      pickupLocation: dispatchPickupLoc,
      pickupTime: dispatchPickupTime,
      driverName: dispatchDriver,
      guestName: dispatchGuestName || undefined,
      vehicleType: dispatchVehicle,
      flightRef: dispatchFlightRef,
      dispatchStatus,
    });
    onAddRecord(record);
    if (autoDownloadIcs && record.icsDispatch) {
      downloadIcsEvent(
        record.icsDispatch,
        `cradle-dispatch-${record.icsDispatch.dateStr}.ics`
      );
    }
    setDispatchGuestName('');
    setDispatchFlightRef('');
  };

  const handleConvertLeadToDispatch = (
    leadRecord: AgentWorkforceExecutionRecord
  ) => {
    const dispatchRec = buildDispatchFromCrmLead(leadRecord, {
      pickupLocation:
        leadRecord.crmRecord?.departureCity || DISPATCH_PICKUP_HUBS[1],
      vehicleType: DISPATCH_VEHICLE_OPTIONS[0],
    });
    onAddRecord(dispatchRec);
    onUpdateStage(leadRecord.id, 'confirmed_dispatch');
  };

  const hasActiveFilters =
    filterCategory !== 'all' ||
    filterStage !== 'all' ||
    searchQuery.trim().length > 0;

  return (
    <div
      data-testid="workforce-log-panel"
      className="flex-1 p-4 sm:p-6 space-y-6 bg-[#FAF8F5]/80 text-[#0A1931]"
    >
      {/* Top 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">
            {crmCopy.pipelineLeadsLabel}
          </div>
          <div
            data-testid="crm-kpi-leads"
            className="mt-1 font-mono text-xl font-semibold text-[#0A1931] tabular-nums"
          >
            {metrics.crmCount}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">
            {crmCopy.pipelineValueLabel}
          </div>
          <div
            data-testid="crm-kpi-pipeline"
            className="mt-1 font-mono text-xl font-semibold text-[#0A1931] tabular-nums"
          >
            {formatCurrency(metrics.pipelineUsd, currency)}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">
            {crmCopy.depositsDueLabel}
          </div>
          <div
            data-testid="crm-kpi-deposits"
            className="mt-1 font-mono text-xl font-semibold text-[#8A6608] tabular-nums"
          >
            {formatCurrency(metrics.depositExpectedUsd, currency)}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">
            {crmCopy.activeDispatchesLabel}
          </div>
          <div
            data-testid="crm-kpi-dispatches"
            className="mt-1 font-mono text-xl font-semibold text-[#0A1931] tabular-nums"
          >
            {metrics.dispatchCount}
          </div>
        </div>
      </div>

      {/* Interactive Filter, Search & Export Toolbar */}
      <div className="space-y-3 pb-4 border-b border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-full md:w-auto overflow-x-auto">
            {(
              [
                { id: 'all', label: crmCopy.filterAll, count: metrics.totalCount },
                { id: 'crm', label: crmCopy.filterCrm, count: metrics.crmCount },
                {
                  id: 'dispatch',
                  label: crmCopy.filterDispatch,
                  count: metrics.dispatchCount,
                },
                {
                  id: 'marketing',
                  label: crmCopy.filterMarketing,
                  count: metrics.marketingCount,
                },
              ] as const
            ).map((tab) => {
              const active = filterCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`crm-filter-tab-${tab.id}`}
                  onClick={() => setFilterCategory(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#0A1931] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A1931]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenGoogleSheets && (
              <button
                type="button"
                data-testid="crm-open-google-sheets-btn"
                onClick={onOpenGoogleSheets}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Google Sheets</span>
              </button>
            )}

            <button
              type="button"
              data-testid="export-crm-csv-btn"
              disabled={filteredRecords.length === 0}
              onClick={() =>
                downloadWorkforceCrmCsv(
                  filteredRecords,
                  'cradle-trails-leads.csv'
                )
              }
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold bg-[#0A1931] hover:bg-[#13294B] text-white rounded-lg transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>{copy.logView.exportCsvBtn}</span>
            </button>

            {records.length > 0 && (
              <button
                type="button"
                data-testid="clear-workforce-log-btn"
                onClick={onClearAll}
                className="inline-flex items-center gap-1 h-9 px-3 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.logView.clearLogBtn}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              data-testid="crm-search-input"
              aria-label={crmCopy.searchPlaceholder}
              placeholder={crmCopy.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-8 pr-3 text-xs bg-white border border-slate-200 rounded-lg text-[#0A1931] placeholder:text-slate-400 focus:outline-none focus:border-[#0A1931]"
            />
          </div>

          <select
            aria-label={crmCopy.stageLabel}
            data-testid="crm-stage-filter"
            value={filterStage}
            onChange={(e) =>
              setFilterStage(e.target.value as 'all' | AgentCrmStage)
            }
            className="h-9 px-3 text-xs bg-white border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931] sm:w-52 shrink-0"
          >
            <option value="all">{crmCopy.allStagesOption}</option>
            {CRM_STAGE_ORDER.map((stage) => (
              <option key={stage} value={stage}>
                {crmCopy.stages[stage]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dual Logger Forms: CRM Lead Logger + 4x4 Driver Dispatch Logger */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
        {/* Form 1: CRM Lead Logger */}
        <form
          onSubmit={handleLeadSubmit}
          data-testid="crm-lead-logger-form"
          className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-3"
        >
          <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-[#0A1931]">
              {copy.quickActions.crmTitle}
            </h3>
            <span className="font-mono text-xs tabular-nums text-[#8A6608] font-semibold">
              {crmCopy.liveQuoteLabel}:{' '}
              {formatCurrency(liveLeadEstimate.totalUsd, currency)} · 30%{' '}
              {formatCurrency(liveLeadEstimate.depositUsd, currency)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {copy.quickActions.guestNameLabel}
              </label>
              <input
                type="text"
                data-testid="crm-lead-name-input"
                aria-label={copy.quickActions.guestNameLabel}
                placeholder={copy.quickActions.guestNamePlaceholder}
                value={leadGuestName}
                onChange={(e) => setLeadGuestName(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {copy.quickActions.contactLabel}
              </label>
              <input
                type="text"
                data-testid="crm-lead-contact-input"
                aria-label={copy.quickActions.contactLabel}
                placeholder={copy.quickActions.contactPlaceholder}
                value={leadContact}
                onChange={(e) => setLeadContact(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {copy.quickActions.emailLabel}
              </label>
              <input
                type="email"
                aria-label={copy.quickActions.emailLabel}
                placeholder={copy.quickActions.emailPlaceholder}
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Package
              </label>
              <select
                aria-label="CRM Package"
                value={leadPkgId}
                onChange={(e) => setLeadPkgId(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
              >
                {TOUR_PACKAGES.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {crmCopy.travelDateLabel}
              </label>
              <input
                type="date"
                aria-label={crmCopy.travelDateLabel}
                value={leadTravelDate}
                onChange={(e) => setLeadTravelDate(e.target.value)}
                className="w-full h-9 px-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {crmCopy.travelersLabel}
              </label>
              <input
                type="number"
                min={1}
                max={20}
                aria-label={crmCopy.travelersLabel}
                value={leadTravelers}
                onChange={(e) =>
                  setLeadTravelers(
                    Math.max(1, Math.min(20, Number(e.target.value) || 1))
                  )
                }
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {crmCopy.roomingLabel}
              </label>
              <select
                aria-label={crmCopy.roomingLabel}
                value={leadRooming}
                onChange={(e) =>
                  setLeadRooming(
                    e.target.value === 'private' ? 'private' : 'shared'
                  )
                }
                className="w-full h-9 px-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
              >
                <option value="shared">{crmCopy.sharedTwin}</option>
                <option value="private">{crmCopy.privateRoom}</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {crmCopy.stageLabel}
              </label>
              <select
                aria-label={crmCopy.stageLabel}
                value={leadStage}
                onChange={(e) =>
                  setLeadStage(e.target.value as AgentCrmStage)
                }
                className="w-full h-9 px-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
              >
                {CRM_STAGE_ORDER.map((stage) => (
                  <option key={stage} value={stage}>
                    {crmCopy.stages[stage]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {copy.quickActions.departureCityLabel}
              </label>
              <input
                type="text"
                aria-label={copy.quickActions.departureCityLabel}
                placeholder={copy.quickActions.departureCityPlaceholder}
                value={leadDepartureCity}
                onChange={(e) => setLeadDepartureCity(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {copy.quickActions.budgetLevelLabel}
              </label>
              <select
                aria-label={copy.quickActions.budgetLevelLabel}
                value={leadBudgetLevel}
                onChange={(e) =>
                  setLeadBudgetLevel(e.target.value as AgentBudgetLevel)
                }
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
              >
                <option value="budget">
                  {copy.quickActions.budgetOptions.budget}
                </option>
                <option value="mid-range">
                  {copy.quickActions.budgetOptions.midRange}
                </option>
                <option value="luxury">
                  {copy.quickActions.budgetOptions.luxury}
                </option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {copy.quickActions.arrivalLabel}
              </label>
              <input
                type="text"
                aria-label={copy.quickActions.arrivalLabel}
                placeholder={copy.quickActions.arrivalPlaceholder}
                value={leadArrival}
                onChange={(e) => setLeadArrival(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              {crmCopy.notesLabel}
            </label>
            <input
              type="text"
              aria-label={crmCopy.notesLabel}
              placeholder={crmCopy.notesPlaceholder}
              value={leadNotes}
              onChange={(e) => setLeadNotes(e.target.value)}
              className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
            />
          </div>

          </div>

          <button
            type="submit"
            data-testid="quick-log-lead-btn"
            className="w-full h-10 px-4 rounded-lg bg-[#0A1931] hover:bg-[#13294B] text-white text-xs font-semibold transition-colors cursor-pointer mt-1"
          >
            {copy.quickActions.logLeadBtn}
          </button>
        </form>

        {/* Form 2: 4x4 Driver Dispatch Logger */}
        <form
          onSubmit={handleDispatchSubmit}
          data-testid="crm-dispatch-logger-form"
          className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-3"
        >
          <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-[#0A1931]">
              {copy.quickActions.dispatchTitle}
            </h3>
            <span className="text-xs font-medium text-slate-500">
              {crmCopy.syncedStatusLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Package
              </label>
              <select
                aria-label="Dispatch Package"
                value={dispatchPkgId}
                onChange={(e) => setDispatchPkgId(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
              >
                {TOUR_PACKAGES.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {copy.quickActions.guestNameLabel}
              </label>
              <input
                type="text"
                data-testid="dispatch-guest-name-input"
                aria-label="Dispatch Guest Name"
                placeholder={copy.quickActions.guestNamePlaceholder}
                value={dispatchGuestName}
                onChange={(e) => setDispatchGuestName(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {crmCopy.travelDateLabel}
              </label>
              <input
                type="date"
                aria-label="Dispatch Date"
                value={dispatchDate}
                onChange={(e) => setDispatchDate(e.target.value)}
                className="w-full h-9 px-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {copy.quickActions.pickupTimeLabel}
              </label>
              <input
                type="time"
                aria-label={copy.quickActions.pickupTimeLabel}
                value={dispatchPickupTime}
                onChange={(e) => setDispatchPickupTime(e.target.value)}
                className="w-full h-9 px-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {crmCopy.travelersLabel}
              </label>
              <input
                type="number"
                min={1}
                max={20}
                aria-label="Dispatch Travelers"
                value={dispatchTravelers}
                onChange={(e) =>
                  setDispatchTravelers(
                    Math.max(1, Math.min(20, Number(e.target.value) || 1))
                  )
                }
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {crmCopy.dispatchStatusLabel}
              </label>
              <select
                aria-label={crmCopy.dispatchStatusLabel}
                value={dispatchStatus}
                onChange={(e) =>
                  setDispatchStatus(e.target.value as AgentDispatchStatus)
                }
                className="w-full h-9 px-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
              >
                {DISPATCH_STATUS_ORDER.map((status) => (
                  <option key={status} value={status}>
                    {crmCopy.dispatchStatuses[status]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {copy.quickActions.pickupLocationLabel}
              </label>
              <input
                type="text"
                list="cradle-pickup-hubs"
                aria-label={copy.quickActions.pickupLocationLabel}
                placeholder={copy.quickActions.pickupLocationPlaceholder}
                value={dispatchPickupLoc}
                onChange={(e) => setDispatchPickupLoc(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
              />
              <datalist id="cradle-pickup-hubs">
                {DISPATCH_PICKUP_HUBS.map((hub) => (
                  <option key={hub} value={hub} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {crmCopy.vehicleLabel}
              </label>
              <select
                aria-label={crmCopy.vehicleLabel}
                value={dispatchVehicle}
                onChange={(e) => setDispatchVehicle(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
              >
                {DISPATCH_VEHICLE_OPTIONS.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {copy.quickActions.driverLabel}
              </label>
              <input
                type="text"
                aria-label={copy.quickActions.driverLabel}
                placeholder={copy.quickActions.driverPlaceholder}
                value={dispatchDriver}
                onChange={(e) => setDispatchDriver(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                {crmCopy.flightRefLabel}
              </label>
              <input
                type="text"
                data-testid="dispatch-flight-ref-input"
                aria-label={crmCopy.flightRefLabel}
                placeholder={crmCopy.flightRefPlaceholder}
                value={dispatchFlightRef}
                onChange={(e) => setDispatchFlightRef(e.target.value)}
                className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931]"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoDownloadIcs}
              onChange={(e) => setAutoDownloadIcs(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 accent-[#0A1931]"
            />
            <span>{crmCopy.autoIcsLabel}</span>
          </label>

          </div>

          <button
            type="submit"
            data-testid="quick-dispatch-ics-btn"
            className="w-full h-10 px-4 rounded-lg bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] text-xs font-semibold transition-colors cursor-pointer mt-1"
          >
            {copy.quickActions.dispatchBtn}
          </button>
        </form>
      </div>

      {/* Operations Ledger */}
      {records.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-[#0A1931]">
            {copy.logView.emptyTitle}
          </p>
          <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
            {copy.logView.emptyBody}
          </p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center space-y-3">
          <p className="text-xs font-medium text-slate-600">
            {crmCopy.noFilterMatches}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setFilterCategory('all');
                setFilterStage('all');
                setSearchQuery('');
              }}
              className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#0A1931] text-white hover:bg-[#13294B] cursor-pointer"
            >
              {crmCopy.resetFiltersBtn}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3" data-testid="workforce-log-list">
          {filteredRecords.map((item) => {
            const isCopied = copiedId === item.id;
            const briefCopied = copiedId === `brief-${item.id}`;
            const textToCopy =
              item.draftText ?? item.whatsappText ?? item.summary;
            const alertLinks = item.crmRecord
              ? buildOwnerLeadAlertLinks(item)
              : null;

            return (
              <article
                key={item.id}
                data-testid={`workforce-log-item-${item.kind}`}
                className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3"
              >
                {/* Unboxed metadata header */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#8A6608]">
                      {item.agentName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.channel}</span>
                    {item.crmRecord && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#0A1931]">
                          {item.crmRecord.ref}
                        </span>
                      </>
                    )}
                    {item.icsDispatch?.flightRef && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#0A1931]">
                          {item.icsDispatch.flightRef}
                        </span>
                      </>
                    )}
                  </div>
                  <span className="font-mono tabular-nums">
                    {item.crmRecord?.travelDate ??
                      item.icsDispatch?.dateStr ??
                      item.createdAt.slice(0, 10)}
                  </span>
                </div>

                {/* Primary Title, Summary & Inline Status Controls */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <h4 className="text-sm font-semibold text-[#0A1931]">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.summary}
                    </p>
                    {item.crmRecord && (
                      <p className="text-xs text-slate-500 tabular-nums">
                        {item.crmRecord.contact} · {item.crmRecord.email}
                        {item.crmRecord.notes ? ` · ${item.crmRecord.notes}` : ''}
                      </p>
                    )}
                    {item.icsDispatch && (
                      <p className="text-xs text-slate-500 tabular-nums">
                        {item.icsDispatch.description}
                      </p>
                    )}
                  </div>

                  {/* Inline Stage / Dispatch Status Selectors */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.crmRecord && (
                      <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <span className="sr-only">{crmCopy.stageLabel}</span>
                        <select
                          aria-label={`${crmCopy.stageLabel} ${item.crmRecord.ref}`}
                          data-testid={`crm-stage-select-${item.id}`}
                          value={item.crmRecord.stage}
                          onChange={(e) =>
                            onUpdateStage(
                              item.id,
                              e.target.value as AgentCrmStage
                            )
                          }
                          className="h-8 px-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
                        >
                          {CRM_STAGE_ORDER.map((st) => (
                            <option key={st} value={st}>
                              {crmCopy.stages[st]}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}

                    {item.icsDispatch && (
                      <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <span className="sr-only">
                          {crmCopy.dispatchStatusLabel}
                        </span>
                        <select
                          aria-label={`${crmCopy.dispatchStatusLabel} ${item.id}`}
                          data-testid={`dispatch-status-select-${item.id}`}
                          value={item.icsDispatch.dispatchStatus ?? 'scheduled'}
                          onChange={(e) =>
                            onUpdateDispatchStatus(
                              item.id,
                              e.target.value as AgentDispatchStatus
                            )
                          }
                          className="h-8 px-2.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg text-[#0A1931] focus:outline-none focus:border-[#0A1931]"
                        >
                          {DISPATCH_STATUS_ORDER.map((st) => (
                            <option key={st} value={st}>
                              {crmCopy.dispatchStatuses[st]}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                  </div>
                </div>

                {/* Action Row */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                  {item.crmRecord && (
                    <button
                      type="button"
                      data-testid="convert-lead-dispatch-btn"
                      onClick={() => handleConvertLeadToDispatch(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{crmCopy.convertToDispatchBtn}</span>
                    </button>
                  )}

                  {item.icsDispatch && (
                    <>
                      <button
                        type="button"
                        data-testid="log-download-ics-btn"
                        onClick={() =>
                          item.icsDispatch &&
                          downloadIcsEvent(
                            item.icsDispatch,
                            `cradle-dispatch-${item.icsDispatch.dateStr}.ics`
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{copy.logView.downloadIcsBtn}</span>
                      </button>
                      <button
                        type="button"
                        data-testid="copy-dispatch-brief-btn"
                        onClick={() =>
                          void handleCopyText(
                            `brief-${item.id}`,
                            buildDispatchBriefText(item)
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-[#0A1931] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {briefCopied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {briefCopied
                            ? copy.logView.copiedLabel
                            : crmCopy.copyDispatchBriefBtn}
                        </span>
                      </button>
                    </>
                  )}

                  {item.whatsappText && (
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                        item.whatsappText
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0A1931] hover:bg-[#13294B] text-white whitespace-nowrap shrink-0"
                    >
                      <MessageCircle
                        className="w-3.5 h-3.5 text-[#D4AF37]"
                        aria-hidden="true"
                      />
                      <span>{copy.logView.sendWhatsAppBtn}</span>
                    </a>
                  )}

                  {alertLinks && (
                    <>
                      <a
                        href={alertLinks.mailtoUrl}
                        data-testid="owner-email-alert-link"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-[#0A1931] whitespace-nowrap shrink-0"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
                        <span>{copy.logView.ownerEmailAlertBtn}</span>
                      </a>
                      <a
                        href={alertLinks.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="owner-whatsapp-alert-link"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-[#0A1931] whitespace-nowrap shrink-0"
                      >
                        <MessageCircle
                          className="w-3.5 h-3.5 text-[#8A6608]"
                          aria-hidden="true"
                        />
                        <span>{copy.logView.ownerWhatsAppAlertBtn}</span>
                      </a>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleCopyText(item.id, textToCopy)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-[#0A1931] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isCopied ? (
                      <Check
                        className="w-3.5 h-3.5 text-emerald-700"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {isCopied
                        ? copy.logView.copiedLabel
                        : copy.logView.copyDraftBtn}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid={`delete-desk-record-${item.id}`}
                    onClick={() => onDeleteRecord(item.id)}
                    aria-label={`${crmCopy.deleteRecordBtn} ${item.title}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer ml-auto whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{crmCopy.deleteRecordBtn}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
