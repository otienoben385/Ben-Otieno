import { useState, type FormEvent } from 'react';
import {
  Bookmark,
  Bot,
  Calendar,
  CalendarCheck,
  CalendarPlus,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  ListChecks,
  Lock,
  LogOut,
  Megaphone,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  Workflow,
} from 'lucide-react';
import { TOUR_PACKAGES, WHATSAPP_NUMBER } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import type {
  AgentChatResponseBody,
  AgentCrmStage,
  AgentDispatchStatus,
  AgentErrorResponseBody,
  AgentUiAction,
  AgentWorkforceExecutionRecord,
  AgentWorkforceRole,
} from '../server/safariAgentTypes';
import {
  AGENT_WORKFORCE_ROSTER,
  OFFICIAL_AGENT_SYSTEM_PROMPT,
  buildAgentKnowledgeBaseDocument,
  downloadAgentKnowledgeBaseMd,
  downloadIcsEvent,
} from '../utils/agenticWorkforce';
import type { CurrencyCode, RoomPreference } from '../utils/travelLogic';
import type { BookingHistoryEntry } from '../utils/loyalty';
import type { BrochureTarget } from '../utils/packageBrochure';
import type { CircuitBudgetTier, MultiCountryCircuit } from '../utils/multiCountry';
import { AgentDeskCrmDispatch } from './AgentDeskCrmDispatch';
import { AdminAuthGate } from './AdminAuthGate';
import { GoogleCalendarSyncPanel } from './GoogleCalendarSyncPanel';
import { GoogleSheetsSyncPanel } from './GoogleSheetsSyncPanel';
import { GoogleTasksSyncPanel } from './GoogleTasksSyncPanel';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actions?: AgentUiAction[];
}

type WorkspaceTab = 'chat' | 'log' | 'sheets' | 'calendar' | 'tasks' | 'stack';

interface SafariAiAgentSectionProps {
  currency: CurrencyCode;
  travelers: number;
  travelDate: string;
  promoCode: string;
  savedPackageIds: string[];
  selectedAddOnIds: string[];
  executionLog: AgentWorkforceExecutionRecord[];
  bookingHistory?: BookingHistoryEntry[];
  flightPickupHint?: { location: string; flightRef: string } | null;
  adminToken: string | null;
  onAdminAuthenticated: (token: string) => void;
  onAdminLogout: () => void;
  onAddExecutions: (items: AgentWorkforceExecutionRecord[]) => void;
  onUpdateStage: (recordId: string, stage: AgentCrmStage) => void;
  onUpdateDispatchStatus: (
    recordId: string,
    status: AgentDispatchStatus
  ) => void;
  onDeleteExecution: (recordId: string) => void;
  onClearExecutions: () => void;
  onPrefillBooking: (params: {
    packageId: string;
    travelers?: number;
    roomPreference?: RoomPreference;
    travelDate?: string;
  }) => void;
  onOpenBrochure: (params: {
    target: BrochureTarget;
    travelers: number;
    roomPreference: RoomPreference;
    budgetTier: CircuitBudgetTier;
  }) => void;
  onOpenCheckout: (packageId: string, travelers: number) => void;
  onSavePackage: (packageId: string) => void;
}

export function SafariAiAgentSection({
  currency,
  travelers,
  travelDate,
  promoCode,
  savedPackageIds,
  selectedAddOnIds,
  executionLog,
  bookingHistory = [],
  flightPickupHint,
  adminToken,
  onAdminAuthenticated,
  onAdminLogout,
  onAddExecutions,
  onUpdateStage,
  onUpdateDispatchStatus,
  onDeleteExecution,
  onClearExecutions,
  onPrefillBooking,
  onOpenBrochure,
  onOpenCheckout,
  onSavePackage,
}: SafariAiAgentSectionProps) {
  const { language, t } = useI18n();
  const copy = t.aiAgent;

  const [activeRole, setActiveRole] =
    useState<AgentWorkforceRole>('inquiry-quote');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('chat');
  const [threadsByRole, setThreadsByRole] = useState<
    Record<AgentWorkforceRole, ChatTurn[]>
  >({
    'inquiry-quote': [],
    'booking-followup': [],
    'ops-dispatch': [],
    'marketing-content': [],
  });
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const defaultQuickPkgId = savedPackageIds[0] ?? TOUR_PACKAGES[0].id;
  const activeRoleCopy = copy.roles[activeRole];
  const roleMessages = threadsByRole[activeRole];
  const visibleMessages: ChatTurn[] =
    roleMessages.length > 0
      ? roleMessages
      : [
          {
            id: `greeting-${activeRole}`,
            role: 'assistant',
            text: activeRoleCopy.greeting,
          },
        ];

  const getRoleIcon = (role: AgentWorkforceRole) => {
    switch (role) {
      case 'inquiry-quote':
        return <Bot className="w-4 h-4 shrink-0" aria-hidden="true" />;
      case 'booking-followup':
        return <Users className="w-4 h-4 shrink-0" aria-hidden="true" />;
      case 'ops-dispatch':
        return <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />;
      case 'marketing-content':
        return <Megaphone className="w-4 h-4 shrink-0" aria-hidden="true" />;
    }
  };

  const handleCopyText = async (id: string, text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback copy unavailable in restricted browser context
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const handleActionClick = (action: AgentUiAction) => {
    const safeTravelers = action.travelers ?? Math.max(1, travelers);
    const safeRoom: RoomPreference = action.roomPreference ?? 'shared';

    switch (action.type) {
      case 'prefill_booking':
        onPrefillBooking({
          packageId: action.packageId,
          travelers: safeTravelers,
          roomPreference: safeRoom,
          travelDate: action.travelDate,
        });
        break;
      case 'open_brochure':
        onOpenBrochure({
          target: action.circuitId
            ? {
                kind: 'multi-country',
                circuitId: action.circuitId as MultiCountryCircuit['id'],
              }
            : { kind: 'standard', pkgId: action.packageId },
          travelers: safeTravelers,
          roomPreference: safeRoom,
          budgetTier: action.budgetTier ?? 'mid-range',
        });
        break;
      case 'open_checkout':
        onOpenCheckout(action.packageId, safeTravelers);
        break;
      case 'save_package':
        onSavePackage(action.packageId);
        break;
      case 'send_whatsapp_followup': {
        const msg =
          action.whatsappMessage ??
          `Hello Cradle and Trails Tours! Following up on ${action.packageTitle} for ${safeTravelers} guests (${travelDate}).`;
        const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          msg
        )}`;
        const link = document.createElement('a');
        link.href = waUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        break;
      }
      case 'export_ics_dispatch':
        if (action.icsDispatch) {
          downloadIcsEvent(
            action.icsDispatch,
            `cradle-dispatch-${action.icsDispatch.dateStr}.ics`
          );
        }
        break;
      case 'log_crm_record':
        setWorkspaceTab('log');
        break;
      case 'copy_campaign_draft':
        if (action.draftText) {
          void handleCopyText(action.id, action.draftText);
        }
        break;
    }
  };

  const getActionIcon = (type: AgentUiAction['type']) => {
    switch (type) {
      case 'prefill_booking':
        return <CalendarCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'open_brochure':
        return <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'open_checkout':
        return <CreditCard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'save_package':
        return <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'send_whatsapp_followup':
        return <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'export_ics_dispatch':
        return <CalendarPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'log_crm_record':
        return <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'copy_campaign_draft':
        return <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    }
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const targetRole = activeRole;
    const userTurn: ChatTurn = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextConversation = [...threadsByRole[targetRole], userTurn];
    setThreadsByRole((prev) => ({
      ...prev,
      [targetRole]: nextConversation,
    }));
    setWorkspaceTab('chat');
    setInputValue('');
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextConversation.map((m) => ({ role: m.role, text: m.text })),
          context: {
            currency,
            language,
            travelers,
            travelDate,
            promoCode,
            savedPackageIds,
            selectedAddOnIds,
            agentRole: targetRole,
          },
        }),
      });

      const data = (await response.json()) as
        | AgentChatResponseBody
        | AgentErrorResponseBody;

      if (!response.ok || !('reply' in data)) {
        const errText =
          'error' in data && data.error
            ? data.error
            : 'Unable to reach the Safari AI Workforce right now.';
        setErrorMessage(errText);
        return;
      }

      const assistantTurn: ChatTurn = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        actions: Array.isArray(data.actions) ? data.actions : [],
      };
      setThreadsByRole((prev) => ({
        ...prev,
        [targetRole]: [...prev[targetRole], assistantTurn],
      }));

      if (Array.isArray(data.executions) && data.executions.length > 0) {
        onAddExecutions(data.executions);
      }
    } catch {
      setErrorMessage(
        'Network error reaching the Safari AI service. Please try again or contact Cradle and Trails Tours on WhatsApp.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const whatsappFallbackHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello Cradle and Trails Tours! I am planning an East Africa safari for ${travelers} travelers (${travelDate}, ${currency}).`
  )}`;

  return (
    <section
      id="ai-agent"
      data-testid="ai-agent-section"
      className="scroll-mt-20 py-14 lg:py-18 max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6"
    >
      {/* Top 4-Agent Workforce Selector Strip */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A6608] tracking-wide">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{copy.eyebrow}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0A1931] leading-tight text-balance">
              {copy.heading}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>
          <p className="text-xs font-medium text-slate-500">
            {copy.workforceSubtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={copy.eyebrow}
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3"
        >
          {AGENT_WORKFORCE_ROSTER.map((meta) => {
            const roleCopy = copy.roles[meta.role];
            const isSelected = activeRole === meta.role;
            return (
              <button
                key={meta.role}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`workforce-role-tab-${meta.role}`}
                onClick={() => {
                  setActiveRole(meta.role);
                  setErrorMessage(null);
                  setWorkspaceTab('chat');
                }}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'bg-[#0A1931] text-white border-[#0A1931] shadow-sm'
                    : 'bg-white text-[#0A1931] border-slate-200 hover:border-[#0A1931]/40 hover:bg-slate-50'
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                  <span
                    className={`inline-flex items-center gap-2 text-xs font-semibold shrink-0 ${
                      isSelected ? 'text-[#D4AF37]' : 'text-[#8A6608]'
                    }`}
                  >
                    {getRoleIcon(meta.role)}
                    <span>
                      {roleCopy.orderLabel}. {roleCopy.agentName}
                    </span>
                  </span>
                  <span
                    className={`text-[11px] font-medium ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {roleCopy.channelLabel}
                  </span>
                </div>
                <div>
                  <div className="text-sm font-semibold leading-snug">
                    {roleCopy.title}
                  </div>
                  <p
                    className={`mt-1 text-xs leading-relaxed line-clamp-2 ${
                      isSelected ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {roleCopy.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workforce Desk (expands full-width when CRM & Dispatch Logger is open) */}
      <div className="bg-[#0A1931] rounded-2xl border border-[#1E3558] overflow-hidden shadow-lg grid grid-cols-1 lg:grid-cols-12">
        {/* Left Role Capabilities & Task Prompts (visible in Agent Chat & Setup tabs) */}
        {workspaceTab !== 'log' && workspaceTab !== 'sheets' && (
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 border-b lg:border-b-0 lg:border-r border-white/10 text-white">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#D4AF37] text-[#0A1931] flex items-center justify-center shrink-0">
                  {getRoleIcon(activeRole)}
                </div>
                <div>
                  <div
                    data-testid="active-agent-name"
                    className="text-base font-semibold text-white"
                  >
                    {activeRoleCopy.orderLabel}. {activeRoleCopy.agentName} —{' '}
                    {activeRoleCopy.title}
                  </div>
                  <div className="text-xs text-[#D4AF37]">
                    {activeRoleCopy.roleTitle}
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                {activeRoleCopy.summary}
              </p>

              <ul className="space-y-2.5 pt-2">
                {activeRoleCopy.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-white/10">
              <p className="text-xs font-semibold text-[#D4AF37]">
                {copy.starterHeading}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                {activeRoleCopy.starterPrompts.map((starter, idx) => (
                  <button
                    key={`${activeRole}-${starter.label}`}
                    type="button"
                    data-testid={`ai-starter-prompt-${idx}`}
                    disabled={isLoading}
                    onClick={() => void sendMessage(starter.prompt)}
                    className="text-left px-3.5 py-2.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 hover:border-[#D4AF37]/60 text-xs font-medium text-slate-100 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {starter.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Right Interactive Multi-Mode Workspace */}
        <div
          className={`${
            workspaceTab === 'log' ||
            workspaceTab === 'sheets' ||
            workspaceTab === 'calendar' ||
            workspaceTab === 'tasks'
              ? 'lg:col-span-12 min-h-[600px]'
              : 'lg:col-span-7 min-h-[520px] max-h-[680px]'
          } bg-white flex flex-col`}
        >
          {/* Workspace Header & Tabs */}
          <div className="px-4 sm:px-5 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-full sm:w-auto">
              <button
                type="button"
                data-testid="workspace-tab-chat"
                onClick={() => setWorkspaceTab('chat')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  workspaceTab === 'chat'
                    ? 'bg-white text-[#0A1931] shadow-xs'
                    : 'text-slate-600 hover:text-[#0A1931]'
                }`}
              >
                <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.workspaceTabs.chat}</span>
              </button>

              <button
                type="button"
                data-testid="workspace-tab-log"
                onClick={() => setWorkspaceTab('log')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  workspaceTab === 'log'
                    ? 'bg-white text-[#0A1931] shadow-xs'
                    : 'text-slate-600 hover:text-[#0A1931]'
                }`}
              >
                {adminToken ? (
                  <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
                )}
                <span>{copy.workspaceTabs.log}</span>
                {adminToken && (
                  <span
                    data-testid="workforce-log-count"
                    className="font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded bg-[#0A1931] text-[#D4AF37] leading-none"
                  >
                    {executionLog.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                data-testid="workspace-tab-sheets"
                onClick={() => setWorkspaceTab('sheets')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  workspaceTab === 'sheets'
                    ? 'bg-white text-[#0A1931] shadow-xs'
                    : 'text-slate-600 hover:text-[#0A1931]'
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
                <span>Google Sheets</span>
              </button>

              <button
                type="button"
                data-testid="workspace-tab-calendar"
                onClick={() => setWorkspaceTab('calendar')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  workspaceTab === 'calendar'
                    ? 'bg-white text-[#0A1931] shadow-xs'
                    : 'text-slate-600 hover:text-[#0A1931]'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
                <span>Google Calendar</span>
              </button>

              <button
                type="button"
                data-testid="workspace-tab-tasks"
                onClick={() => setWorkspaceTab('tasks')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  workspaceTab === 'tasks'
                    ? 'bg-white text-[#0A1931] shadow-xs'
                    : 'text-slate-600 hover:text-[#0A1931]'
                }`}
              >
                <ListChecks className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
                <span>Google Tasks</span>
              </button>

              <button
                type="button"
                data-testid="workspace-tab-stack"
                onClick={() => setWorkspaceTab('stack')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  workspaceTab === 'stack'
                    ? 'bg-white text-[#0A1931] shadow-xs'
                    : 'text-slate-600 hover:text-[#0A1931]'
                }`}
              >
                <Workflow className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.workspaceTabs.stack}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span
                data-testid="ai-agent-context-pill"
                className="text-[11px] font-mono tabular-nums text-slate-600"
              >
                {copy.contextBanner(travelers, currency, travelDate)}
              </span>
              {workspaceTab === 'chat' && roleMessages.length > 0 && (
                <button
                  type="button"
                  data-testid="ai-agent-reset-btn"
                  onClick={() => {
                    setThreadsByRole((prev) => ({
                      ...prev,
                      [activeRole]: [],
                    }));
                    setErrorMessage(null);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#0A1931] bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>{copy.clearChatBtn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Mode 1: Agent Chat Workspace */}
          {workspaceTab === 'chat' && (
            <>
              <div
                data-testid="ai-agent-transcript"
                className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAF8F5]/60"
              >
                {visibleMessages.map((turn) => {
                  const isUser = turn.role === 'user';
                  return (
                    <div
                      key={turn.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[90%] sm:max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                          isUser
                            ? 'bg-[#0A1931] text-white rounded-br-sm'
                            : 'bg-white text-[#0A1931] border border-slate-200 rounded-bl-sm shadow-xs'
                        }`}
                      >
                        {turn.text}
                      </div>

                      {!isUser && turn.actions && turn.actions.length > 0 && (
                        <div className="mt-2.5 max-w-[90%] space-y-1.5">
                          <p className="text-[11px] font-semibold text-[#8A6608]">
                            {copy.actionsHeading}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {turn.actions.map((action) => {
                              const isSaved =
                                action.type === 'save_package' &&
                                savedPackageIds.includes(action.packageId);
                              const isCopied = copiedId === action.id;
                              return (
                                <button
                                  key={action.id}
                                  type="button"
                                  data-testid={`ai-action-btn-${action.type}`}
                                  onClick={() => handleActionClick(action)}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                    action.type === 'prefill_booking' ||
                                    action.type === 'export_ics_dispatch'
                                      ? 'bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931]'
                                      : isSaved || isCopied
                                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                                        : 'bg-white hover:bg-slate-100 text-[#0A1931] border border-slate-300'
                                  }`}
                                >
                                  {isCopied ? (
                                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  ) : (
                                    getActionIcon(action.type)
                                  )}
                                  <span>
                                    {isCopied
                                      ? copy.logView.copiedLabel
                                      : `${action.label}: ${action.packageTitle}`}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {isLoading && (
                  <div
                    data-testid="ai-agent-loading"
                    className="flex items-center gap-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-xl px-4 py-3 w-fit"
                  >
                    <Sparkles
                      className="w-4 h-4 text-[#8A6608] animate-spin"
                      aria-hidden="true"
                    />
                    <span>{copy.thinkingLabel}</span>
                  </div>
                )}

                {errorMessage && (
                  <div
                    role="alert"
                    data-testid="ai-agent-error"
                    className="rounded-xl bg-amber-50 border border-amber-300 p-4 text-xs sm:text-sm text-amber-950 space-y-2"
                  >
                    <p>
                      <strong className="font-semibold">{copy.serviceNoticePrefix}</strong>{' '}
                      {errorMessage}
                    </p>
                    <a
                      href={whatsappFallbackHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-[#0A1931] hover:text-[#8A6608] underline underline-offset-2"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{copy.askWhatsAppFallback}</span>
                    </a>
                  </div>
                )}
              </div>

              <form
                onSubmit={handleSubmit}
                className="p-4 border-t border-slate-200 bg-white flex items-center gap-2.5"
              >
                <label htmlFor="ai-agent-input" className="sr-only">
                  {copy.inputLabel}
                </label>
                <input
                  id="ai-agent-input"
                  data-testid="ai-agent-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={copy.inputPlaceholder}
                  disabled={isLoading}
                  maxLength={1000}
                  className="flex-1 h-11 px-3.5 text-sm text-[#0A1931] bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:outline-none focus:border-[#0A1931]"
                />
                <button
                  type="submit"
                  data-testid="ai-agent-submit"
                  disabled={isLoading || inputValue.trim().length === 0}
                  className="inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold text-[#0A1931] bg-[#D4AF37] hover:bg-[#C39C28] rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  <span>{copy.sendBtn}</span>
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            </>
          )}

          {/* Mode 2: Dedicated CRM & 4x4 Dispatch Logger (Admin Protected) */}
          {workspaceTab === 'log' &&
            (adminToken ? (
              <div className="flex-1 flex flex-col">
                <div className="px-4 sm:px-6 py-2.5 bg-emerald-50/70 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                    Admin Operations Session Active
                  </span>
                  <button
                    type="button"
                    data-testid="crm-admin-logout-btn"
                    onClick={onAdminLogout}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Lock Desk
                  </button>
                </div>
                <AgentDeskCrmDispatch
                  records={executionLog}
                  currency={currency}
                  defaultTravelers={travelers}
                  defaultTravelDate={travelDate}
                  promoCode={promoCode}
                  defaultPackageId={defaultQuickPkgId}
                  initialPickupHint={flightPickupHint?.location}
                  initialFlightHint={flightPickupHint?.flightRef}
                  onAddRecord={(rec) => onAddExecutions([rec])}
                  onUpdateStage={onUpdateStage}
                  onUpdateDispatchStatus={onUpdateDispatchStatus}
                  onDeleteRecord={onDeleteExecution}
                  onClearAll={onClearExecutions}
                  onOpenGoogleSheets={() => setWorkspaceTab('sheets')}
                />
              </div>
            ) : (
              <div className="flex-1 bg-[#FAF8F5]/80 flex items-center justify-center">
                <AdminAuthGate
                  title="Cradle and Trails CRM & 4x4 Dispatch Desk"
                  subtitle="Guest inquiries, pipeline stages, and driver dispatch manifests are restricted to authorized operations staff."
                  onAuthenticated={onAdminAuthenticated}
                />
              </div>
            ))}

          {/* Mode 3: Google Sheets & Drive Live Sync */}
          {workspaceTab === 'sheets' && (
            <GoogleSheetsSyncPanel
              records={executionLog}
              bookingHistory={bookingHistory}
              currency={currency}
              adminToken={adminToken}
              onImportRecords={(imported) => {
                onAddExecutions(imported);
              }}
              onRequestUnlockAdmin={() => setWorkspaceTab('log')}
            />
          )}

          {/* Mode 4: Google Calendar Dispatch & Departure Sync */}
          {workspaceTab === 'calendar' && (
            <GoogleCalendarSyncPanel
              records={executionLog}
              bookingHistory={bookingHistory}
              currency={currency}
            />
          )}

          {/* Mode 5: Google Tasks Follow-Up Checklists */}
          {workspaceTab === 'tasks' && (
            <GoogleTasksSyncPanel
              records={executionLog}
              bookingHistory={bookingHistory}
              currency={currency}
            />
          )}

          {/* Mode 3: 4-Step AI Chat, Knowledge Base, System Prompt & WhatsApp Stack */}
          {workspaceTab === 'stack' && (
            <div
              data-testid="workforce-stack-panel"
              className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-[#FAF8F5]/60"
            >
              <div className="space-y-1">
                <h3 className="font-display text-lg font-semibold text-[#0A1931] text-balance">
                  {copy.stackView.heading}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {copy.stackView.intro}
                </p>
              </div>

              {/* Step 1: Verified Knowledge Base & Pricing Document */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-[#0A1931]">
                    {copy.stackView.step1Title}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {copy.stackView.step1Body}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-testid="download-kb-md-btn"
                    onClick={() => downloadAgentKnowledgeBaseMd()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A1931] hover:bg-[#13294B] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span>{copy.stackView.downloadKbBtn}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="copy-kb-btn"
                    onClick={() =>
                      void handleCopyText(
                        'kb-doc',
                        buildAgentKnowledgeBaseDocument()
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[#0A1931] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedId === 'kb-doc' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
                    )}
                    <span>
                      {copiedId === 'kb-doc'
                        ? copy.logView.copiedLabel
                        : copy.stackView.copyKbBtn}
                    </span>
                  </button>
                </div>
              </div>

              {/* Step 2: Chat & WhatsApp Platform Options */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-[#0A1931]">
                  {copy.stackView.step2Title}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5">
                    <div className="text-xs font-semibold text-[#8A6608]">
                      Website + WhatsApp
                    </div>
                    <h5 className="text-xs sm:text-sm font-semibold text-[#0A1931]">
                      {copy.stackView.step2WebTitle}
                    </h5>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {copy.stackView.step2WebBody}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5">
                    <div className="text-xs font-semibold text-[#8A6608]">
                      WhatsApp-First SIM
                    </div>
                    <h5 className="text-xs sm:text-sm font-semibold text-[#0A1931]">
                      {copy.stackView.step2WaTitle}
                    </h5>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {copy.stackView.step2WaBody}
                    </p>
                  </div>
                </div>
              </div>

              {/* Step 3: Copy-Ready System Prompt */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-semibold text-[#0A1931]">
                      {copy.stackView.step3Title}
                    </h4>
                    <p className="text-xs text-slate-600">
                      {copy.stackView.step3Body}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="copy-system-prompt-btn"
                    onClick={() =>
                      void handleCopyText(
                        'system-prompt',
                        OFFICIAL_AGENT_SYSTEM_PROMPT
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copiedId === 'system-prompt' ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {copiedId === 'system-prompt'
                        ? copy.logView.copiedLabel
                        : copy.stackView.copyPromptBtn}
                    </span>
                  </button>
                </div>
                <pre
                  data-testid="official-system-prompt-box"
                  className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200 whitespace-pre-wrap leading-relaxed"
                >
                  {OFFICIAL_AGENT_SYSTEM_PROMPT}
                </pre>
              </div>

              {/* Step 4: Automated Lead Capture & Instant Owner Alerts */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="space-y-1.5">
                  <h4 className="text-sm font-semibold text-[#0A1931]">
                    {copy.stackView.step4Title}
                  </h4>
                  <ul className="space-y-1 text-xs text-slate-600 leading-relaxed">
                    <li>{copy.stackView.step4TriggerLabel}</li>
                    <li>{copy.stackView.step4Action1Label}</li>
                    <li>{copy.stackView.step4Action2Label}</li>
                  </ul>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#0A1931]">
                    {copy.stackView.schemaLabel}
                  </div>
                  <pre className="text-[11px] font-mono text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200 overflow-x-auto">
{`{
  "sheet": "Cradle & Trails Leads",
  "ownerAlertEmail": "cradleandtrailstours@gmail.com",
  "name": "Sarah Jenkins",
  "phone": "+44 7700 900123",
  "departureCity": "Nairobi JKIA",
  "budgetLevel": "mid-range",
  "package": "Bush + Beach Combo - $1200",
  "date": "${travelDate}",
  "travelers": "${travelers}"
}`}
                  </pre>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    data-testid="open-google-sheets-from-stack-btn"
                    onClick={() => setWorkspaceTab('sheets')}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Connect Google Sheets</span>
                  </button>
                  <button
                    type="button"
                    data-testid="open-lead-logger-btn"
                    onClick={() => setWorkspaceTab('log')}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0A1931] hover:bg-[#13294B] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span>{copy.stackView.openLeadLogBtn}</span>
                  </button>
                  <a
                    href="#book"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[#0A1931] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <CalendarCheck className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
                    <span>{copy.stackView.goToBookingBtn}</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
