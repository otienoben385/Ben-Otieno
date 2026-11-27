import {
  SUPPORTED_LANGUAGES,
  resolveLanguageCode,
  type LanguageOption,
} from '../i18n/translations';
import type { LanguageCode } from './travelLogic';

export interface NavbarLanguageOption extends LanguageOption {
  englishLabel: string;
}

const ENGLISH_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  sw: 'Swahili',
  fr: 'French',
  de: 'German',
};

export const NAVBAR_LANGUAGE_CODES: readonly LanguageCode[] = ['en', 'sw', 'fr'];

export function getNavbarLanguageOptions(): NavbarLanguageOption[] {
  return NAVBAR_LANGUAGE_CODES.map((code) => {
    const base =
      SUPPORTED_LANGUAGES.find((item) => item.code === code) ??
      SUPPORTED_LANGUAGES[0];
    return {
      ...base,
      englishLabel: ENGLISH_LABELS[base.code],
    };
  });
}

export function getActiveNavbarLanguage(
  rawLanguage?: string | null
): NavbarLanguageOption {
  const code = resolveLanguageCode(rawLanguage);
  const options = getNavbarLanguageOptions();
  const matched = options.find((opt) => opt.code === code);
  if (matched) return matched;

  const fallback =
    SUPPORTED_LANGUAGES.find((item) => item.code === code) ??
    SUPPORTED_LANGUAGES[0];
  return {
    ...fallback,
    englishLabel: ENGLISH_LABELS[fallback.code],
  };
}
