import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FOUNDER_IMAGE } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import { EditorialImage } from './EditorialImage';

export function AboutFaqSection() {
  const { t } = useI18n();
  const copy = t.about;
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  return (
    <section
      id="about"
      className="scroll-mt-20 py-16 lg:py-20 max-w-[1280px] mx-auto px-4 sm:px-6 space-y-16"
    >
      {/* Founder Spotlight & Story */}
      <div className="bg-[#0A1931] text-white rounded-2xl p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-4 flex flex-col items-center text-center">
          <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden border-4 border-[#D4AF37] bg-white shrink-0">
            <EditorialImage
              src={FOUNDER_IMAGE}
              alt="Cradle and Trails Tours safari specialists in Mombasa, Kenya"
              titleFallback="Cradle and Trails Tours"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <h3 className="font-display text-2xl font-semibold text-white mt-5">
            Cradle and Trails Tours
          </h3>
          <p className="text-xs font-medium text-[#D4AF37] tracking-wide mt-1">
            {copy.founderRole}
          </p>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#D4AF37] tracking-wide mb-2">
              {copy.eyebrow}
            </p>
            <blockquote className="font-display text-xl sm:text-2xl text-white leading-snug text-balance">
              {copy.quote}
            </blockquote>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-white/15 text-sm">
            <div>
              <h4 className="font-semibold text-[#D4AF37] mb-1">
                {copy.storyTitle}
              </h4>
              <p className="text-slate-300 leading-relaxed text-xs sm:text-sm">
                {copy.storyText}
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-[#D4AF37] mb-1">
                {copy.missionTitle}
              </h4>
              <p className="text-slate-300 leading-relaxed text-xs sm:text-sm">
                {copy.missionText}
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-[#D4AF37] mb-1">
                {copy.visionTitle}
              </h4>
              <p className="text-slate-300 leading-relaxed text-xs sm:text-sm">
                {copy.visionText}
              </p>
            </div>
          </div>

          <div
            data-testid="about-smart-support"
            className="pt-6 border-t border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-5"
          >
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#D4AF37] tracking-wide">
                {copy.smartSupportEyebrow}
              </p>
              <p className="text-sm sm:text-base text-white leading-relaxed font-medium">
                {copy.smartSupportText}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                {copy.smartSupportHumanNote}
              </p>
            </div>
            <a
              href="#ai-agent"
              data-testid="about-smart-support-cta"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#C39C28] text-[#0A1931] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {copy.smartSupportCta}
            </a>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div id="faq" className="scroll-mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4">
          <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
            {copy.faqEyebrow}
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#0A1931] text-balance mb-3">
            {copy.faqHeading}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {copy.faqSubtitle}
          </p>
        </div>

        <div className="lg:col-span-8 divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden bg-white">
          {copy.faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#0A1931]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#0A1931]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed bg-slate-50/60">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
