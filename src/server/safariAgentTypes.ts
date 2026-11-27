import type { CurrencyCode } from '../utils/currency.ts';

export type AgentLanguageCode = 'en' | 'sw' | 'fr' | 'de';
export type AgentRoomPreference = 'shared' | 'private';

export type AgentWorkforceRole =
  | 'inquiry-quote'
  | 'booking-followup'
  | 'ops-dispatch'
  | 'marketing-content';

export type AgentCrmStage =
  | 'new_lead'
  | 'quote_sent'
  | 'deposit_pending'
  | 'confirmed_dispatch'
  | 'completed'
  | 'campaign_ready';

export type AgentDispatchStatus =
  | 'scheduled'
  | 'en_route'
  | 'picked_up'
  | 'completed';

export type AgentLeadSource =
  | 'WhatsApp'
  | 'Website / AI Chat'
  | 'TikTok'
  | 'Instagram'
  | 'Google Ads';

export type AgentPaymentMethod =
  | 'M-Pesa'
  | 'Card'
  | 'PayPal'
  | 'Bank Transfer';

export interface AgentChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface AgentClientContext {
  currency: CurrencyCode;
  language: AgentLanguageCode;
  travelers: number;
  travelDate: string;
  promoCode: string;
  savedPackageIds: string[];
  selectedAddOnIds: string[];
  agentRole?: AgentWorkforceRole;
}

export type AgentActionType =
  | 'prefill_booking'
  | 'open_brochure'
  | 'open_checkout'
  | 'save_package'
  | 'send_whatsapp_followup'
  | 'export_ics_dispatch'
  | 'log_crm_record'
  | 'copy_campaign_draft';

export type AgentBudgetLevel = 'budget' | 'mid-range' | 'luxury';

export interface AgentCrmRecordPayload {
  ref: string;
  stage: AgentCrmStage;
  guestName: string;
  contact: string;
  email: string;
  packageId: string;
  packageTitle: string;
  appsScriptPackageKey: string;
  travelDate: string;
  travelers: number;
  roomPreference: AgentRoomPreference;
  departureCity?: string;
  budgetLevel?: AgentBudgetLevel;
  leadSource?: AgentLeadSource;
  paymentMethod?: AgentPaymentMethod;
  exchangeRateKes?: number;
  totalUsd: number;
  totalKes?: number;
  depositUsd: number;
  depositKes?: number;
  balanceDueUsd?: number;
  balanceDueKes?: number;
  assignedDriver?: string;
  assignedVehicle?: string;
  dispatchStatus?: AgentDispatchStatus;
  notes: string;
}

export interface AgentIcsDispatchPayload {
  title: string;
  dateStr: string;
  pickupTime: string;
  location: string;
  driverOrGuide: string;
  description: string;
  guestName?: string;
  travelers?: number;
  packageId?: string;
  vehicleType?: string;
  flightRef?: string;
  dispatchStatus?: AgentDispatchStatus;
  leadSource?: AgentLeadSource;
  paymentMethod?: AgentPaymentMethod;
  sourceLeadRef?: string;
}

export interface AgentWorkforceExecutionRecord {
  id: string;
  role: AgentWorkforceRole;
  agentName: string;
  kind: 'quote' | 'lead_followup' | 'ops_dispatch' | 'crm_log' | 'marketing_draft';
  title: string;
  summary: string;
  channel: string;
  createdAt: string;
  updatedAt?: string;
  whatsappText?: string;
  draftText?: string;
  crmRecord?: AgentCrmRecordPayload;
  icsDispatch?: AgentIcsDispatchPayload;
}

export interface PackageRateEntry {
  id: string;
  title: string;
  durationLabel: string;
  category: string;
  priceUsd: number;
  privateUpgradePerGuestUsd: number;
  isActive: boolean;
}

export interface DriverRosterEntry {
  id: string;
  name: string;
  phone: string;
  languages: string;
  licenseBadge: string;
  isActive: boolean;
}

export interface VehicleRosterEntry {
  id: string;
  label: string;
  plate: string;
  capacity: number;
  vehicleType: string;
  isActive: boolean;
}

export interface RatesFleetConfig {
  companyName: string;
  usdToKesRate: number;
  depositPercent: number;
  packageRates: PackageRateEntry[];
  drivers: DriverRosterEntry[];
  vehicles: VehicleRosterEntry[];
  updatedAt: string;
}

export interface AgentUiAction {
  id: string;
  type: AgentActionType;
  label: string;
  packageId: string;
  packageTitle: string;
  travelers?: number;
  roomPreference?: AgentRoomPreference;
  travelDate?: string;
  circuitId?: string;
  budgetTier?: 'mid-range' | 'luxury';
  whatsappMessage?: string;
  draftText?: string;
  crmRecord?: AgentCrmRecordPayload;
  icsDispatch?: AgentIcsDispatchPayload;
}

export interface AgentChatResponseBody {
  reply: string;
  actions: AgentUiAction[];
  executions: AgentWorkforceExecutionRecord[];
}

export interface AgentErrorResponseBody {
  error: string;
  code:
    | 'INVALID_REQUEST'
    | 'MISSING_API_KEY'
    | 'PERMISSION_DENIED'
    | 'QUOTA_EXCEEDED'
    | 'UPSTREAM_ERROR';
}
