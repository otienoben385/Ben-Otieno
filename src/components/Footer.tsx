import { Phone, Terminal } from 'lucide-react';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
  GOOGLE_REVIEW_URL,
  INSTAGRAM_URL,
  SOCIAL_HANDLE,
  WHATSAPP_NUMBER,
} from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import { BrandLogo } from './BrandLogo';
import type { LegalPolicyTab } from './LegalPolicyModal';

interface FooterProps {
  onOpenDiagnostics?: () => void;
  onOpenPolicy?: (tab: LegalPolicyTab) => void;
}

export function Footer({ onOpenDiagnostics, onOpenPolicy }: FooterProps) {
  const { t } = useI18n();
  const copy = t.footer;

  return (
    <footer className="bg-[#0A1931] text-slate-300 border-t border-slate-800">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogo size={54} />
              <div>
                <div className="font-display text-xl font-semibold text-[#D4AF37]">
                  Cradle and Trails Tours
                </div>
                <p className="text-xs text-slate-400">{copy.tagline}</p>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              {copy.summary}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-sm">
            <div className="text-xs font-semibold text-white mb-3">
              {copy.explore}
            </div>
            <ul className="space-y-2 text-slate-300">
              <li>
                <a href="#packages" className="hover:text-[#D4AF37] transition-colors">
                  {copy.packagesLink}
                </a>
              </li>
              <li>
                <a href="#saved-trips" className="hover:text-[#D4AF37] transition-colors">
                  {copy.savedTripsLink}
                </a>
              </li>
              <li>
                <a href="#calendar" className="hover:text-[#D4AF37] transition-colors">
                  {copy.calendarLink}
                </a>
              </li>
              <li>
                <a href="#maps" className="hover:text-[#D4AF37] transition-colors">
                  {copy.mapsLink}
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-[#D4AF37] transition-colors">
                  {copy.galleryLink}
                </a>
              </li>
              <li>
                <a href="#blog" className="hover:text-[#D4AF37] transition-colors">
                  {copy.blogLink}
                </a>
              </li>
              <li>
                <a href="#ai-agent" className="hover:text-[#D4AF37] transition-colors">
                  {copy.aiAgentLink}
                </a>
              </li>
              <li>
                <a href="#carbon" className="hover:text-[#D4AF37] transition-colors">
                  {copy.carbonLink}
                </a>
              </li>
              <li>
                <a href="#leadership" className="hover:text-[#D4AF37] transition-colors">
                  {copy.leadershipLink}
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-[#D4AF37] transition-colors">
                  {copy.reviewsLink}
                </a>
              </li>
              <li>
                <a href="#requirements" className="hover:text-[#D4AF37] transition-colors">
                  {copy.requirementsLink}
                </a>
              </li>
              <li>
                <a href="#packing" className="hover:text-[#D4AF37] transition-colors">
                  {copy.packingLink}
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#D4AF37] transition-colors">
                  {copy.faqLink}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2 text-sm">
            <div className="text-xs font-semibold text-white mb-3">
              {copy.contactDesk}
            </div>
            <p className="text-slate-300">
              Cradle and Trails Tours ·{' '}
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  'Hello Cradle and Trails Tours! I want to book a safari.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D4AF37] hover:underline"
              >
                {CONTACT_PHONE_DISPLAY} (WhatsApp)
              </a>
            </p>
            <p>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-slate-300 hover:text-[#D4AF37] hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
            <p className="text-xs text-slate-400 pt-1">{copy.hours}</p>
            <div className="pt-2">
              <a
                href={CONTACT_PHONE_TEL}
                data-testid="footer-quick-call"
                aria-label={copy.quickCallAria}
                className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-3.5 py-2 text-xs font-semibold text-[#0A1931] hover:bg-[#e3c04f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] transition-colors"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.quickCallBtn}</span>
                <span className="font-mono tabular-nums opacity-85">
                  {CONTACT_PHONE_DISPLAY}
                </span>
              </a>
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D4AF37] hover:underline"
              >
                Instagram ({SOCIAL_HANDLE})
              </a>
              <a
                href={GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-200 hover:text-[#D4AF37] hover:underline"
              >
                {copy.googleReview}
              </a>
            </div>

            {onOpenPolicy && (
              <div className="pt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
                <button
                  type="button"
                  data-testid="footer-policy-terms"
                  onClick={() => onOpenPolicy('terms')}
                  className="hover:text-[#D4AF37] underline underline-offset-4 cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
                <button
                  type="button"
                  data-testid="footer-policy-cancellation"
                  onClick={() => onOpenPolicy('cancellation')}
                  className="hover:text-[#D4AF37] underline underline-offset-4 cursor-pointer"
                >
                  Cancellation &amp; Refunds
                </button>
                <button
                  type="button"
                  data-testid="footer-policy-privacy"
                  onClick={() => onOpenPolicy('privacy')}
                  className="hover:text-[#D4AF37] underline underline-offset-4 cursor-pointer"
                >
                  Privacy Policy
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>{copy.copyright}</p>
          <div className="flex flex-wrap items-center gap-4">
            <p>{copy.paymentsAccepted}</p>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="footer-sitemap-link"
              className="text-slate-300 hover:text-[#D4AF37] underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              Sitemap (XML)
            </a>
            {onOpenDiagnostics && (
              <button
                type="button"
                data-testid="footer-dev-diagnostics"
                onClick={onOpenDiagnostics}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 hover:bg-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-[#D4AF37] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Terminal className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{copy.devDiagnosticsBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
