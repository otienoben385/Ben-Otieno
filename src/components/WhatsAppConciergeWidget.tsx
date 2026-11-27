import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  RotateCcw,
  X,
} from 'lucide-react';
import { CONTACT_PHONE_DISPLAY, FOUNDER_IMAGE } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  buildConciergeDefaultMessage,
  buildConciergeWhatsAppUrl,
  getConciergeQuickPrompts,
  getSectionDisplayName,
  type ConciergeContext,
} from '../utils/travelLogic';

interface WhatsAppConciergeWidgetProps {
  context: ConciergeContext;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  presetMessage?: { id: number; text: string } | null;
}

export function WhatsAppConciergeWidget({
  context,
  isOpen,
  onToggle,
  onClose,
  presetMessage,
}: WhatsAppConciergeWidgetProps) {
  const { language, t } = useI18n();
  const copy = t.concierge;

  const defaultMessage = useMemo(
    () => buildConciergeDefaultMessage({ ...context, language }),
    [context, language]
  );
  const quickPrompts = useMemo(
    () => getConciergeQuickPrompts({ ...context, language }),
    [context, language]
  );
  const sectionLabel = useMemo(
    () => getSectionDisplayName(context.section, language),
    [context.section, language]
  );

  const [draft, setDraft] = useState<string>(defaultMessage);
  const [hasCustomDraft, setHasCustomDraft] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const lastPresetIdRef = useRef<number | null>(null);

  // Sync explicit preset messages (e.g. Essential Requirements handoff) or follow live section context.
  useEffect(() => {
    if (presetMessage?.text && presetMessage.id !== lastPresetIdRef.current) {
      lastPresetIdRef.current = presetMessage.id;
      setDraft(presetMessage.text);
      setHasCustomDraft(true);
      return;
    }
    if (!hasCustomDraft) {
      setDraft(defaultMessage);
    }
  }, [defaultMessage, hasCustomDraft, presetMessage]);

  // Allow dismissing the concierge drawer with Escape.
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const whatsappUrl = useMemo(() => buildConciergeWhatsAppUrl(draft), [draft]);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <section
          id="whatsapp-concierge-panel"
          role="dialog"
          aria-modal="false"
          aria-label={copy.title}
          className="w-[calc(100vw-2rem)] sm:w-[384px] max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl text-[#0A1931]"
        >
          {/* Concierge Header with Founder Portrait */}
          <div className="bg-[#0A1931] text-white px-4 py-3.5 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={FOUNDER_IMAGE}
                alt="Cradle and Trails Tours safari specialists"
                className="w-10 h-10 rounded-full object-cover object-top border-2 border-[#D4AF37] bg-white shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37] truncate">
                  {copy.title}
                </p>
                <h2 className="font-display text-base font-semibold leading-snug mt-0.5 truncate">
                  {copy.subtitle}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5 font-mono tabular-nums">
                  +{CONTACT_PHONE_DISPLAY.replace(/^0/, '254 ')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeAria}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Live Context Bar */}
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <span className="text-slate-500">{copy.viewingLabel} </span>
              <span
                data-testid="concierge-section-label"
                className="font-semibold text-[#0A1931]"
              >
                {sectionLabel}
              </span>
            </div>
            {context.savedPackageTitles.length > 0 && (
              <span className="text-[#8A6608] font-semibold shrink-0 tabular-nums">
                {copy.savedBadge(context.savedPackageTitles.length)}
              </span>
            )}
          </div>

          <div className="p-4 space-y-3.5">
            {/* Quick Context Prompts */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                {copy.suggestedHeading}
              </p>
              <div className="flex flex-col gap-1.5">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt.id}
                    type="button"
                    onClick={() => {
                      setDraft(prompt.message);
                      setHasCustomDraft(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#0A1931]/5 hover:border-[#0A1931]/30 text-xs font-medium text-[#0A1931] transition-colors cursor-pointer"
                  >
                    {prompt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Editable Pre-filled Message */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="concierge-message-input"
                  className="text-xs font-semibold text-[#0A1931]"
                >
                  {copy.prefilledLabel}
                </label>
                {hasCustomDraft && (
                  <button
                    type="button"
                    onClick={() => {
                      setHasCustomDraft(false);
                      setDraft(defaultMessage);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A6608] hover:text-[#0A1931] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>{copy.resetToView}</span>
                  </button>
                )}
              </div>
              <textarea
                id="concierge-message-input"
                rows={4}
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setHasCustomDraft(true);
                }}
                className="w-full px-3 py-2 text-xs leading-relaxed text-[#0A1931] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/60 focus:border-[#0A1931] resize-y"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{copy.sendOnWhatsApp}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-85" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleCopyMessage}
                aria-label={copy.copy}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0A1931] transition-colors cursor-pointer shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                    <span>{copy.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                    <span>{copy.copy}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Compact Sticky Launcher (<= 44px height to respect 15% mobile sticky cap) */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="whatsapp-concierge-panel"
        className="h-11 px-4 rounded-xl bg-[#0A1931] hover:bg-[#13294B] text-white border border-[#D4AF37]/50 shadow-lg flex items-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
      >
        <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" aria-hidden="true" />
        <span>{copy.launcherLabel}</span>
      </button>
    </div>
  );
}
