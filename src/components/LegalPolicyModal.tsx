import { useEffect } from 'react';
import { FileCheck2, Lock, RotateCcw, ShieldCheck, X } from 'lucide-react';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  WHATSAPP_NUMBER,
} from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import type { LanguageCode } from '../utils/travelLogic';

export type LegalPolicyTab = 'terms' | 'cancellation' | 'privacy';

interface LegalPolicyModalProps {
  activeTab: LegalPolicyTab | null;
  onSelectTab: (tab: LegalPolicyTab) => void;
  onClose: () => void;
}

interface PolicyTabCopy {
  eyebrow: string;
  heading: string;
  subtitle: string;
  lastUpdated: string;
  tabs: Record<LegalPolicyTab, string>;
  closeAria: string;
  supportPrompt: string;
  whatsappCta: string;
}

const MODAL_LABELS: Record<LanguageCode, PolicyTabCopy> = {
  en: {
    eyebrow: 'Cradle and Trails Tours Ltd · Mombasa, Kenya',
    heading: 'Booking Policies & Legal Compliance',
    subtitle:
      'Transparent deposit terms, safari cancellation tiers, and data protection standards under Kenyan & international travel law.',
    lastUpdated: 'Effective November 2026',
    tabs: {
      terms: 'Terms & Conditions',
      cancellation: 'Cancellation & Refunds',
      privacy: 'Privacy Policy',
    },
    closeAria: 'Close legal and policy dialog',
    supportPrompt: 'Questions about park permits, deposits, or your personal data?',
    whatsappCta: 'Speak with Operations Desk',
  },
  sw: {
    eyebrow: 'Cradle and Trails Tours Ltd · Mombasa, Kenya',
    heading: 'Sera za Uhifadhi & Masharti ya Kisheria',
    subtitle:
      'Masharti ya uwazi ya amana ya 30%, viwango vya kughairi safari, na ulinzi wa faragha ya data za wageni.',
    lastUpdated: 'Imesasishwa Novemba 2026',
    tabs: {
      terms: 'Masharti & Vigezo',
      cancellation: 'Kughairi & Marejesho',
      privacy: 'Sera ya Faragha',
    },
    closeAria: 'Funga dirisha la sera na masharti',
    supportPrompt: 'Una swali kuhusu vibali vya mbuga, amana, au data zako?',
    whatsappCta: 'Wasiliana na Dawati la Huduma',
  },
  fr: {
    eyebrow: 'Cradle and Trails Tours Ltd · Mombasa, Kenya',
    heading: 'Conditions Générales & Politiques Légales',
    subtitle:
      'Modalités transparentes d’acompte de 30 %, barème d’annulation et protection des données voyageurs.',
    lastUpdated: 'En vigueur novembre 2026',
    tabs: {
      terms: 'Conditions Générales',
      cancellation: 'Annulation & Remboursement',
      privacy: 'Confidentialité',
    },
    closeAria: 'Fermer la fenêtre des mentions légales',
    supportPrompt: 'Une question sur les permis de parc, l’acompte ou vos données ?',
    whatsappCta: 'Contacter le Bureau Opérations',
  },
  de: {
    eyebrow: 'Cradle and Trails Tours Ltd · Mombasa, Kenia',
    heading: 'Reisebedingungen & Datenschutz',
    subtitle:
      'Transparente 30-%-Anzahlungsregeln, Stornierungsstaffeln und Datenschutzstandards nach kenianischem & EU-Recht.',
    lastUpdated: 'Stand November 2026',
    tabs: {
      terms: 'AGB & Reisebedingungen',
      cancellation: 'Stornierung & Erstattung',
      privacy: 'Datenschutz',
    },
    closeAria: 'Rechtliche Hinweise schließen',
    supportPrompt: 'Fragen zu Parkgenehmigungen, Anzahlung oder Datenschutz?',
    whatsappCta: 'Kontakt zum Operationsteam',
  },
};

export function LegalPolicyModal({
  activeTab,
  onSelectTab,
  onClose,
}: LegalPolicyModalProps) {
  const { language } = useI18n();
  const labels = MODAL_LABELS[language] ?? MODAL_LABELS.en;

  useEffect(() => {
    if (!activeTab) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeTab, onClose]);

  if (!activeTab) return null;

  const whatsappSupportUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hello Cradle and Trails Tours! I have a question about your booking terms and cancellation policy.'
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0A1931]/70 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-policy-modal-title"
        data-testid="legal-policy-modal"
        className="w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden bg-white rounded-2xl border border-slate-200 shadow-2xl text-[#0A1931]"
      >
        {/* Header */}
        <div className="bg-[#0A1931] text-white px-6 py-5 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
              {labels.eyebrow}
            </p>
            <h2
              id="legal-policy-modal-title"
              className="font-display text-xl sm:text-2xl font-semibold text-white"
            >
              {labels.heading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              {labels.subtitle}
            </p>
          </div>

          <button
            type="button"
            data-testid="legal-modal-close"
            aria-label={labels.closeAria}
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Policy Navigation Tabs */}
        <div
          role="tablist"
          aria-label={labels.heading}
          className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'terms'}
              data-testid="legal-tab-terms"
              onClick={() => onSelectTab('terms')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'terms'
                  ? 'bg-[#0A1931] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{labels.tabs.terms}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cancellation'}
              data-testid="legal-tab-cancellation"
              onClick={() => onSelectTab('cancellation')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'cancellation'
                  ? 'bg-[#0A1931] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{labels.tabs.cancellation}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'privacy'}
              data-testid="legal-tab-privacy"
              onClick={() => onSelectTab('privacy')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'privacy'
                  ? 'bg-[#0A1931] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{labels.tabs.privacy}</span>
            </button>
          </div>

          <span className="text-[11px] font-mono text-slate-500">
            {labels.lastUpdated}
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm text-slate-700 leading-relaxed">
          {activeTab === 'terms' && (
            <div data-testid="legal-panel-terms" className="space-y-5">
              <section className="space-y-1.5">
                <h3 className="text-base font-semibold text-[#0A1931]">
                  1. Reservations & 30% Deposit Schedule
                </h3>
                <p>
                  A <strong>30% booking deposit</strong> secures your safari 4x4 Land
                  Cruiser allocation, driver-guide, and lodge rooms with Cradle and
                  Trails Tours Ltd. The remaining 70% balance is due{' '}
                  <strong>30 days prior to departure</strong> (or immediately upon
                  booking for departures within 30 days). Accepted settlement methods
                  include M-Pesa Paybill/Till, Visa/Mastercard, PayPal, and USD/KES
                  bank wire transfers.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-semibold text-[#0A1931]">
                  2. Park Fees, Residency Status & Seasonal Tariffs
                </h3>
                <p>
                  Quoted safari rates reflect published Kenya Wildlife Service (KWS),
                  Narok County (Maasai Mara), and Tanzania National Parks (TANAPA)
                  conservation fees at the time of confirmation. East African Resident
                  and Kenyan Citizen rates require valid national ID, Kenyan passport,
                  or valid EAC work/residence permits presented at park entry gates.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-semibold text-[#0A1931]">
                  3. Domestic Bush Flights & Luggage Allowance
                </h3>
                <p>
                  Light aircraft connections (Wilson Airport, Maasai Mara airstrips,
                  Ukunda/Diani, and Serengeti) enforce a strict{' '}
                  <strong>15 kg (33 lbs) soft-sided duffel bag limit</strong> per
                  passenger. Complimentary luggage storage is available at our Nairobi
                  or Mombasa dispatch offices upon request.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-semibold text-[#0A1931]">
                  4. Travel Insurance, Health & Operator Compliance
                </h3>
                <p>
                  All guests are strongly advised to carry comprehensive travel and
                  medical evacuation insurance (such as AMREF Flying Doctors Maisha
                  cover). Cradle and Trails Tours Ltd operates licensed 4x4 safari
                  vehicles under Kenyan Tourism Regulatory Authority (TRA) safety
                  standards and may adjust routing only when necessary due to weather,
                  road conditions, or wildlife conservation directives.
                </p>
              </section>
            </div>
          )}

          {activeTab === 'cancellation' && (
            <div data-testid="legal-panel-cancellation" className="space-y-5">
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs sm:text-sm text-amber-950">
                All cancellation or rescheduling requests must be submitted in writing
                via email (<strong>{CONTACT_EMAIL}</strong>) or verified WhatsApp (
                <strong>{CONTACT_PHONE_DISPLAY}</strong>). The date received by our
                Mombasa operations desk determines the applicable tier below.
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[#0A1931]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Notice Before Departure</th>
                      <th className="py-3 px-4 font-semibold">Refund / Credit Policy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#0A1931]">
                        60+ days before safari
                      </td>
                      <td className="py-3 px-4">
                        Full refund of deposit minus a 5% payment gateway & permit
                        administration fee, or 100% free date transfer.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#0A1931]">
                        30 to 59 days before safari
                      </td>
                      <td className="py-3 px-4">
                        50% of deposit refunded, or <strong>100% safari credit</strong>{' '}
                        valid for 12 months on rescheduled dates.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#0A1931]">
                        15 to 29 days before safari
                      </td>
                      <td className="py-3 px-4">
                        50% of total package cost retained (committed lodge & domestic
                        flight holds); remaining 50% refunded.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-[#0A1931]">
                        Under 14 days / No-show
                      </td>
                      <td className="py-3 px-4">
                        Non-refundable due to final non-recoverable lodge, camp, and
                        park entry commitments. Travel insurance claims supported with
                        official operator documentation.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <section className="space-y-1.5">
                <h3 className="text-base font-semibold text-[#0A1931]">
                  Flexible Date Amendments
                </h3>
                <p>
                  If border closures, airline schedule changes, or documented medical
                  emergencies affect your travel window, Cradle and Trails Tours Ltd
                  waives internal amendment fees and negotiates lodge date transfers on
                  your behalf wherever partner properties permit.
                </p>
              </section>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div data-testid="legal-panel-privacy" className="space-y-5">
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:text-sm">
                <ShieldCheck
                  className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p>
                  Cradle and Trails Tours Ltd complies with the{' '}
                  <strong>Kenya Data Protection Act (2019)</strong> and international
                  GDPR principles when handling traveler inquiries, passport/eTA
                  guidance, and park permit records.
                </p>
              </div>

              <section className="space-y-1.5">
                <h3 className="text-base font-semibold text-[#0A1931]">
                  1. Information We Collect
                </h3>
                <p>
                  We collect only the details necessary to quote and operate your
                  journey: your full name, phone/WhatsApp number, email address,
                  preferred travel dates, party size (including adult/child counts and
                  residency category for park tariffs), and optional flight/dietary
                  notes you provide.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-semibold text-[#0A1931]">
                  2. How Your Data Is Used
                </h3>
                <p>
                  Your details are shared strictly with confirmed accommodation
                  partners, domestic bush airlines, SGR rail ticketing, and park
                  authorities when issuing permits and dispatch briefs. We never sell,
                  rent, or trade guest data to third-party advertisers.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-base font-semibold text-[#0A1931]">
                  3. Security, Retention & Deletion Rights
                </h3>
                <p>
                  Administrative CRM records are access-controlled and retained only
                  for active itinerary operations and statutory tax compliance. You may
                  request a copy, correction, or deletion of your personal booking
                  records at any time by writing to{' '}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-semibold text-[#8A6608] underline"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  .
                </p>
              </section>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-slate-600">{labels.supportPrompt}</p>
          <a
            href={whatsappSupportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0A1931] hover:bg-[#13294B] px-4 py-2 text-xs font-semibold text-[#D4AF37] transition-colors"
          >
            <span>{labels.whatsappCta}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
