import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bookmark,
  Check,
  ChevronDown,
  Coins,
  Globe,
  Menu,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  convertAcrossAllCurrencies,
  parseArbitraryAmount,
} from '../utils/currency';
import {
  getActiveNavbarLanguage,
  getNavbarLanguageOptions,
} from '../utils/languageSwitcher';
import {
  CURRENCY_OPTIONS,
  formatCurrency,
  formatRateSummary,
  type CurrencyCode,
  type LanguageCode,
} from '../utils/travelLogic';
import type { LoyaltyTierStatus } from '../utils/loyalty';
import { BrandLogo } from './BrandLogo';
import { LoyaltyTierIcon } from './LoyaltyTierDrawer';

interface NavbarProps {
  currency: CurrencyCode;
  language?: LanguageCode;
  savedCount: number;
  loyaltyStatus: LoyaltyTierStatus;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onChangeLanguage?: (language: LanguageCode) => void;
  onOpenSavedTrips: () => void;
  onOpenLoyaltyDrawer: () => void;
  onBookSafariClick: () => void;
}

export function Navbar({
  currency,
  language: languageProp,
  savedCount,
  loyaltyStatus,
  onChangeCurrency,
  onChangeLanguage,
  onOpenSavedTrips,
  onOpenLoyaltyDrawer,
  onBookSafariClick,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [converterOpen, setConverterOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [converterAmountRaw, setConverterAmountRaw] = useState('450');
  const [converterSourceCurrency, setConverterSourceCurrency] =
    useState<CurrencyCode>(currency);
  const converterRef = useRef<HTMLDivElement | null>(null);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const { language: contextLanguage, setLanguage, t } = useI18n();
  const activeLanguageCode = languageProp ?? contextLanguage;
  const languageOptions = getNavbarLanguageOptions();
  const activeLangOption = getActiveNavbarLanguage(activeLanguageCode);
  const tierCopy = t.loyalty.tiers[loyaltyStatus.tierId];

  const handleSelectLanguage = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    onChangeLanguage?.(nextLang);
    setLangMenuOpen(false);
  };

  useEffect(() => {
    setConverterSourceCurrency(currency);
  }, [currency]);

  useEffect(() => {
    if (!converterOpen && !langMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        converterRef.current &&
        !converterRef.current.contains(e.target as Node)
      ) {
        setConverterOpen(false);
      }
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(e.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConverterOpen(false);
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [converterOpen, langMenuOpen]);

  const parsedAmount = parseArbitraryAmount(converterAmountRaw);
  const convertedResults = convertAcrossAllCurrencies(
    parsedAmount,
    converterSourceCurrency
  );

  const loyaltyButtonStyles =
    loyaltyStatus.tierId === 'platinum'
      ? 'border-[#0A1931] bg-[#0A1931] text-[#D4AF37] hover:bg-[#13294B]'
      : loyaltyStatus.tierId === 'gold'
        ? 'border-[#D4AF37] bg-amber-50 text-[#0A1931] hover:bg-amber-100/80'
        : loyaltyStatus.tierId === 'silver'
          ? 'border-slate-400 bg-slate-100 text-[#0A1931] hover:border-slate-500'
          : 'border-slate-200 bg-slate-50 text-[#0A1931] hover:border-slate-300';

  const navLinks: Array<{
    href: string;
    label: string;
    visibilityClass: string;
  }> = [
    { href: '#packages', label: t.nav.packages, visibilityClass: 'inline' },
    { href: '#ai-agent', label: t.nav.aiAgent, visibilityClass: 'inline' },
    { href: '#gallery', label: t.nav.gallery, visibilityClass: 'hidden xl:inline' },
    { href: '#blog', label: t.nav.blog, visibilityClass: 'hidden xl:inline' },
    { href: '#maps', label: t.nav.maps, visibilityClass: 'inline' },
    { href: '#carbon', label: t.nav.carbon, visibilityClass: 'hidden lg:inline' },
    { href: '#packing', label: t.nav.packing, visibilityClass: 'hidden xl:inline' },
    { href: '#reviews', label: t.nav.reviews, visibilityClass: 'hidden xl:inline' },
    { href: '#about', label: t.nav.about, visibilityClass: 'hidden 2xl:inline' },
  ];

  return (
    <>
      {/* Top seasonal specials & live exchange-rate reference bar */}
      <div className="bg-[#D4AF37] text-[#0A1931] border-b border-[#B8962E]/40">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <p className="tabular-nums" data-testid="seasonal-deals-banner">
            {t.nav.seasonalDealsPrefix} {t.nav.christmas} {formatCurrency(999, currency)} ·{' '}
            {t.nav.newYear} {formatCurrency(1099, currency)} · {t.nav.serengeti}{' '}
            {formatCurrency(950, currency)}
          </p>
          <span
            data-testid="navbar-rate-badge"
            className="font-mono text-[11px] font-semibold tabular-nums text-[#0A1931]/90"
          >
            {t.nav.rateLabel}: {formatRateSummary(currency)}
          </span>
        </div>
      </div>

      {/* Sticky 64px 3-zone header with Loyalty Tier indicator, Saved Trips, Currency Mini-Converter & Language Switchers */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-2.5 sm:px-6 h-16 flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Zone 1: Official Crest Logo + Brand Wordmark */}
          <a
            href="#home"
            className="inline-flex items-center gap-1.5 sm:gap-2 text-[#0A1931] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A1931]"
          >
            <BrandLogo size={30} />
            <span className="font-display text-[15px] sm:text-lg xl:text-xl font-semibold tracking-tight">
              Cradle &amp; Trails<span className="hidden 2xl:inline"> Tours</span>
            </span>
          </a>

          {/* Zone 2: Concise single-line section links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-2 lg:gap-2.5 xl:gap-3 text-xs xl:text-[13px] font-medium text-slate-600"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`${link.visibilityClass} hover:text-[#0A1931] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A1931]`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Loyalty Tier + Saved Trips + Currency (+ Mini-Converter) + Language + Primary CTA + Mobile Toggle */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              data-testid="navbar-loyalty-btn"
              data-loyalty-tier={loyaltyStatus.tierId}
              onClick={onOpenLoyaltyDrawer}
              aria-label={t.loyalty.navbarAria(
                tierCopy.name,
                loyaltyStatus.bookingCount
              )}
              className={`hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0A1931] ${loyaltyButtonStyles}`}
            >
              <LoyaltyTierIcon
                tierId={loyaltyStatus.tierId}
                className={`w-3.5 h-3.5 shrink-0 ${
                  loyaltyStatus.tierId === 'platinum'
                    ? 'text-[#D4AF37]'
                    : 'text-[#8A6608]'
                }`}
              />
              <span data-testid="navbar-loyalty-label" className="hidden xl:inline">
                {tierCopy.shortLabel}
              </span>
              <span
                data-testid="navbar-loyalty-count"
                className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-full leading-none ${
                  loyaltyStatus.tierId === 'platinum'
                    ? 'bg-[#D4AF37] text-[#0A1931]'
                    : loyaltyStatus.isReturningCustomer
                      ? 'bg-[#0A1931] text-[#D4AF37]'
                      : 'bg-slate-200 text-slate-700'
                }`}
              >
                {loyaltyStatus.bookingCount}
              </span>
            </button>

            <button
              type="button"
              data-testid="navbar-saved-trips-btn"
              onClick={onOpenSavedTrips}
              title={t.nav.savedTrips}
              aria-label={`${t.nav.savedTrips} (${savedCount})`}
              className={`hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0A1931] ${
                savedCount > 0
                  ? 'border-[#D4AF37] bg-amber-50 text-[#0A1931] hover:bg-amber-100/80'
                  : 'border-slate-200 bg-slate-50 text-[#0A1931] hover:border-slate-300'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 shrink-0 ${
                  savedCount > 0 ? 'text-[#8A6608] fill-[#D4AF37]' : 'text-[#8A6608]'
                }`}
                aria-hidden="true"
              />
              <span className="hidden 2xl:inline">{t.nav.savedTrips}</span>
              <span
                data-testid="navbar-saved-count"
                className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-full leading-none ${
                  savedCount > 0
                    ? 'bg-[#0A1931] text-[#D4AF37]'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {savedCount}
              </span>
            </button>

            {/* Currency Switcher + Interactive Mini-Converter Popup */}
            <div ref={converterRef} className="relative flex items-center gap-1">
              <label
                htmlFor="currency-select"
                className="inline-flex items-center gap-1 h-9 px-1.5 sm:px-2 rounded-lg border border-slate-200 bg-slate-50 hover:border-slate-300 text-xs font-semibold text-[#0A1931]"
              >
                <Coins
                  className="w-3.5 h-3.5 text-[#8A6608] shrink-0 hidden sm:block"
                  aria-hidden="true"
                />
                <span className="sr-only">{t.nav.currencyLabel}</span>
                <select
                  id="currency-select"
                  data-testid="navbar-currency-select"
                  aria-label={t.nav.currencyLabel}
                  value={currency}
                  onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
                  className="bg-transparent text-[#0A1931] text-xs font-mono font-semibold cursor-pointer focus:outline-none max-w-[54px] sm:max-w-none"
                >
                  {CURRENCY_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                data-testid="currency-converter-toggle"
                aria-expanded={converterOpen}
                aria-label={t.nav.converter.toggleAria}
                title={t.nav.converter.title}
                onClick={() => setConverterOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 h-9 px-1.5 sm:px-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A1931] ${
                  converterOpen
                    ? 'bg-[#0A1931] border-[#0A1931] text-[#D4AF37]'
                    : 'bg-slate-50 border-slate-200 text-[#0A1931] hover:border-[#D4AF37]'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden 2xl:inline">{t.nav.converter.toggleLabel}</span>
              </button>

              {converterOpen && (
                <div
                  data-testid="currency-converter-popover"
                  role="dialog"
                  aria-label={t.nav.converter.title}
                  className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[104px] sm:top-11 sm:w-[336px] z-50 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <div>
                      <p className="text-xs font-semibold text-[#0A1931]">
                        {t.nav.converter.title}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {t.nav.converter.rateNote}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={t.modal.closeAria}
                      onClick={() => setConverterOpen(false)}
                      className="w-7 h-7 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-[#0A1931] hover:bg-slate-100 cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-[1fr_104px] gap-2 items-end">
                    <div>
                      <label
                        htmlFor="mini-converter-amount"
                        className="block text-[11px] font-semibold text-slate-600 mb-1"
                      >
                        {t.nav.converter.amountLabel}
                      </label>
                      <input
                        id="mini-converter-amount"
                        data-testid="currency-converter-amount"
                        type="text"
                        inputMode="decimal"
                        value={converterAmountRaw}
                        onChange={(e) => setConverterAmountRaw(e.target.value)}
                        placeholder="450"
                        className="w-full h-9 px-2.5 text-sm font-mono font-semibold text-[#0A1931] bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0A1931] tabular-nums"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="mini-converter-source"
                        className="block text-[11px] font-semibold text-slate-600 mb-1"
                      >
                        {t.nav.converter.sourceLabel}
                      </label>
                      <select
                        id="mini-converter-source"
                        data-testid="currency-converter-source"
                        value={converterSourceCurrency}
                        onChange={(e) =>
                          setConverterSourceCurrency(e.target.value as CurrencyCode)
                        }
                        className="w-full h-9 px-2 text-xs font-mono font-semibold text-[#0A1931] bg-slate-50 border border-slate-200 rounded-lg cursor-pointer focus:outline-none focus:border-[#0A1931]"
                      >
                        {CURRENCY_OPTIONS.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {opt.code}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {convertedResults.map((entry) => {
                      const isActiveSite = entry.code === currency;
                      return (
                        <div
                          key={entry.code}
                          data-testid={`currency-converter-result-${entry.code}`}
                          className={`p-2.5 rounded-xl border transition-colors ${
                            isActiveSite
                              ? 'bg-amber-50/70 border-[#D4AF37]'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500">
                            <span className="font-semibold text-[#0A1931]">
                              {entry.code}
                            </span>
                            <button
                              type="button"
                              data-testid={`currency-converter-apply-${entry.code}`}
                              onClick={() => {
                                onChangeCurrency(entry.code);
                              }}
                              disabled={isActiveSite}
                              className={`text-[10px] font-semibold truncate max-w-[115px] cursor-pointer ${
                                isActiveSite
                                  ? 'text-[#15803D] cursor-default'
                                  : 'text-[#8A6608] hover:text-[#0A1931] underline underline-offset-2'
                              }`}
                            >
                              {isActiveSite
                                ? t.nav.converter.activeLabel
                                : t.nav.converter.applyCurrencyBtn}
                            </button>
                          </div>
                          <p className="mt-1 font-mono text-sm font-semibold text-[#0A1931] tabular-nums">
                            {entry.formattedValue}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Language Selection Dropdown (English, Swahili, French via I18nProvider) */}
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                id="language-select"
                data-testid="navbar-language-select"
                aria-haspopup="listbox"
                aria-expanded={langMenuOpen}
                aria-label={`${t.nav.languageLabel}: ${activeLangOption.nativeLabel}`}
                onClick={() => {
                  setConverterOpen(false);
                  setLangMenuOpen((prev) => !prev);
                }}
                className={`inline-flex items-center gap-1.5 h-9 px-2 sm:px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0A1931] ${
                  langMenuOpen
                    ? 'bg-[#0A1931] border-[#0A1931] text-white'
                    : 'bg-slate-50 border-slate-200 text-[#0A1931] hover:border-[#D4AF37]'
                }`}
              >
                <Globe
                  className={`w-3.5 h-3.5 shrink-0 ${
                    langMenuOpen ? 'text-[#D4AF37]' : 'text-[#8A6608]'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-mono uppercase">{activeLangOption.shortLabel}</span>
                <span className="hidden xl:inline text-[11px] font-medium opacity-80">
                  {activeLangOption.nativeLabel}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                    langMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {langMenuOpen && (
                <ul
                  role="listbox"
                  data-testid="navbar-language-dropdown"
                  aria-label={t.nav.languageLabel}
                  className="absolute right-0 top-11 w-52 z-50 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 space-y-0.5"
                >
                  {languageOptions.map((opt) => {
                    const isSelected = activeLanguageCode === opt.code;
                    return (
                      <li key={opt.code} role="presentation">
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          data-testid={`navbar-language-option-${opt.code}`}
                          onClick={() => handleSelectLanguage(opt.code)}
                          className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left text-xs transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#0A1931] text-white font-semibold'
                              : 'text-[#0A1931] hover:bg-amber-50'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded uppercase shrink-0 ${
                                isSelected
                                  ? 'bg-[#D4AF37] text-[#0A1931]'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {opt.shortLabel}
                            </span>
                            <span className="truncate">
                              {opt.nativeLabel}
                              {opt.nativeLabel !== opt.englishLabel && (
                                <span
                                  className={`ml-1 text-[11px] font-normal ${
                                    isSelected ? 'text-slate-300' : 'text-slate-500'
                                  }`}
                                >
                                  ({opt.englishLabel})
                                </span>
                              )}
                            </span>
                          </span>
                          {isSelected && (
                            <Check
                              className="w-3.5 h-3.5 text-[#D4AF37] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={onBookSafariClick}
              className="hidden sm:inline-flex items-center justify-center px-3.5 lg:px-4 py-2 text-sm font-medium text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A1931]"
            >
              {t.nav.bookAndPay}
            </button>

            <button
              type="button"
              aria-label={mobileOpen ? t.nav.closeMenuAria : t.nav.openMenuAria}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="relative md:hidden inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-lg text-[#0A1931] hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A1931]"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
              {!mobileOpen && (savedCount > 0 || loyaltyStatus.isReturningCustomer) && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D4AF37] ring-2 ring-white"
                />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-slate-200 bg-white px-4 py-4 flex flex-col gap-3"
          >
            <button
              type="button"
              data-testid="mobile-loyalty-btn"
              onClick={() => {
                setMobileOpen(false);
                onOpenLoyaltyDrawer();
              }}
              className={`w-full py-2.5 px-3 flex items-center justify-between text-sm font-semibold border rounded-lg cursor-pointer ${loyaltyButtonStyles}`}
            >
              <span className="inline-flex items-center gap-2">
                <LoyaltyTierIcon
                  tierId={loyaltyStatus.tierId}
                  className={`w-4 h-4 ${
                    loyaltyStatus.tierId === 'platinum'
                      ? 'text-[#D4AF37]'
                      : 'text-[#8A6608]'
                  }`}
                />
                <span>{tierCopy.name}</span>
              </span>
              <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-[#0A1931] text-[#D4AF37] tabular-nums">
                {loyaltyStatus.bookingCount}
              </span>
            </button>

            <button
              type="button"
              data-testid="mobile-saved-trips-btn"
              onClick={() => {
                setMobileOpen(false);
                onOpenSavedTrips();
              }}
              className="w-full py-2.5 px-3 flex items-center justify-between text-sm font-semibold text-[#0A1931] bg-amber-50 border border-[#D4AF37]/60 rounded-lg cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#8A6608]" aria-hidden="true" />
                <span>{t.nav.savedTrips}</span>
              </span>
              <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-[#0A1931] text-[#D4AF37] tabular-nums">
                {savedCount}
              </span>
            </button>
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-sm font-medium text-slate-700 hover:text-[#0A1931] whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}

            <div className="pt-2 border-t border-slate-100">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#8A6608]" aria-hidden="true" />
                <span>{t.nav.languageLabel}</span>
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {languageOptions.map((opt) => {
                  const isSelected = activeLanguageCode === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      data-testid={`mobile-language-btn-${opt.code}`}
                      aria-pressed={isSelected}
                      onClick={() => {
                        handleSelectLanguage(opt.code);
                        setMobileOpen(false);
                      }}
                      className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0A1931] border-[#0A1931] text-white'
                          : 'bg-slate-50 border-slate-200 text-[#0A1931] hover:border-[#D4AF37]'
                      }`}
                    >
                      {opt.nativeLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookSafariClick();
              }}
              className="mt-1 w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors cursor-pointer"
            >
              {t.nav.bookAndPay}
            </button>
          </nav>
        )}
      </header>
    </>
  );
}
