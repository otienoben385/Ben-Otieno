import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nContext';

type DirectorId =
  | 'ben-otieno'
  | 'jane-atieno'
  | 'millicent-atieno'
  | 'mercy-anyango'
  | 'alice-obiero';

interface DirectorProfile {
  id: DirectorId;
  initials: string;
  name: string;
  staggerClass: string;
  linkedinUrl: string;
  twitterUrl: string;
}

const DIRECTORS: DirectorProfile[] = [
  {
    id: 'ben-otieno',
    initials: 'BO',
    name: 'Ben Otieno',
    staggerClass: 'delay-0',
    linkedinUrl: 'https://www.linkedin.com/in/ben-otieno-cradle-and-trails',
    twitterUrl: 'https://twitter.com/benotieno_ctt',
  },
  {
    id: 'jane-atieno',
    initials: 'JA',
    name: 'Jane Atieno',
    staggerClass: 'delay-75',
    linkedinUrl: 'https://www.linkedin.com/in/jane-atieno-cradle-and-trails',
    twitterUrl: 'https://twitter.com/janeatieno_ctt',
  },
  {
    id: 'millicent-atieno',
    initials: 'MA',
    name: 'Millicent Atieno',
    staggerClass: 'delay-150',
    linkedinUrl: 'https://www.linkedin.com/in/millicent-atieno-cradle-and-trails',
    twitterUrl: 'https://twitter.com/millicent_ctt',
  },
  {
    id: 'mercy-anyango',
    initials: 'MA',
    name: 'Mercy Anyango',
    staggerClass: 'delay-200',
    linkedinUrl: 'https://www.linkedin.com/in/mercy-anyango-cradle-and-trails',
    twitterUrl: 'https://twitter.com/mercyanyango_ctt',
  },
  {
    id: 'alice-obiero',
    initials: 'AO',
    name: 'Alice Obiero',
    staggerClass: 'delay-300',
    linkedinUrl: 'https://www.linkedin.com/in/alice-obiero-cradle-and-trails',
    twitterUrl: 'https://twitter.com/aliceobiero_ctt',
  },
];

function LinkedInIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-3.5 h-3.5"
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-3.5 h-3.5"
      aria-hidden="true"
    >
      <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23Z" />
    </svg>
  );
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function LeadershipSection() {
  const { t } = useI18n();
  const copy = t.leadership;
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const [visibleIds, setVisibleIds] = useState<Record<string, boolean>>(() => {
    if (
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      prefersReducedMotion()
    ) {
      return Object.fromEntries(DIRECTORS.map((d) => [d.id, true]));
    }
    return {};
  });

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      prefersReducedMotion()
    ) {
      setVisibleIds(Object.fromEntries(DIRECTORS.map((d) => [d.id, true])));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const revealedIds: string[] = [];
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const directorId = entry.target.getAttribute('data-director-id');
            if (directorId) {
              revealedIds.push(directorId);
            }
            observer.unobserve(entry.target);
          }
        }
        if (revealedIds.length > 0) {
          setVisibleIds((prev) => {
            const next = { ...prev };
            for (const id of revealedIds) {
              next[id] = true;
            }
            return next;
          });
        }
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    for (const director of DIRECTORS) {
      const el = cardRefs.current[director.id];
      if (el) {
        observer.observe(el);
      }
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="leadership"
      data-testid="leadership-section"
      aria-labelledby="leadership-heading"
      className="scroll-mt-20 bg-slate-50 border-t border-slate-200/80 py-16 lg:py-20"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 text-center">
        <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#8A6608] mb-2">
          {copy.eyebrow}
        </p>
        <h2
          id="leadership-heading"
          className="font-display text-3xl sm:text-4xl font-bold text-[#0F1E36] text-balance mb-4"
        >
          {copy.heading}
        </h2>
        <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-600 leading-relaxed mb-12">
          {copy.subtitle}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {DIRECTORS.map((director) => {
            const localized = copy.directors[director.id];
            const isVisible = Boolean(visibleIds[director.id]);

            return (
              <article
                key={director.id}
                ref={(el) => {
                  cardRefs.current[director.id] = el;
                }}
                data-director-id={director.id}
                data-testid={`leadership-card-${director.id}`}
                data-visible={isVisible ? 'true' : 'false'}
                className={`bg-white rounded-xl px-5 py-7 border border-slate-200/80 border-t-4 border-t-[#D4AF37] shadow-sm transition-all duration-700 ease-out will-change-transform motion-reduce:transition-none motion-reduce:transform-none ${
                  director.staggerClass
                } ${
                  isVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-6'
                }`}
              >
                <div
                  aria-hidden="true"
                  className="w-24 h-24 rounded-full bg-[#0F1E36] text-[#D4AF37] border-[3px] border-[#D4AF37] mx-auto mb-4 flex items-center justify-center font-display text-2xl font-bold tracking-wide shadow-sm"
                >
                  {director.initials}
                </div>
                <h3 className="text-lg font-bold text-[#0F1E36] mb-1.5">
                  {director.name}
                </h3>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#8A6608] mb-3 min-h-[2rem] flex items-center justify-center">
                  {localized.role}
                </p>
                <div className="flex items-center justify-center gap-2.5 mb-3.5">
                  <a
                    href={director.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${director.name} on LinkedIn`}
                    data-testid={`leadership-linkedin-${director.id}`}
                    className="w-8 h-8 rounded-full border border-slate-200 bg-slate-50 text-[#0F1E36] hover:bg-[#0F1E36] hover:text-[#D4AF37] hover:border-[#0F1E36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] transition-colors flex items-center justify-center"
                  >
                    <LinkedInIcon />
                  </a>
                  <a
                    href={director.twitterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${director.name} on Twitter`}
                    data-testid={`leadership-twitter-${director.id}`}
                    className="w-8 h-8 rounded-full border border-slate-200 bg-slate-50 text-[#0F1E36] hover:bg-[#0F1E36] hover:text-[#D4AF37] hover:border-[#0F1E36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] transition-colors flex items-center justify-center"
                  >
                    <TwitterIcon />
                  </a>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {localized.bio}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
