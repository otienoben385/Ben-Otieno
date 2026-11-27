import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NAVBAR_LANGUAGE_CODES,
  getActiveNavbarLanguage,
  getNavbarLanguageOptions,
} from './languageSwitcher';

test('getNavbarLanguageOptions returns English, Swahili, and French options in order', () => {
  const options = getNavbarLanguageOptions();
  assert.deepEqual(
    options.map((opt) => opt.code),
    [...NAVBAR_LANGUAGE_CODES]
  );
  assert.deepEqual(
    options.map((opt) => opt.code),
    ['en', 'sw', 'fr']
  );
  assert.deepEqual(
    options.map((opt) => opt.nativeLabel),
    ['English', 'Kiswahili', 'Français']
  );
  assert.deepEqual(
    options.map((opt) => opt.englishLabel),
    ['English', 'Swahili', 'French']
  );
});

test('getActiveNavbarLanguage resolves region tags and falls back safely to English', () => {
  assert.equal(getActiveNavbarLanguage('en').code, 'en');
  assert.equal(getActiveNavbarLanguage('sw-KE').code, 'sw');
  assert.equal(getActiveNavbarLanguage('fr_FR').code, 'fr');
  assert.equal(getActiveNavbarLanguage('unknown').code, 'en');
  assert.equal(getActiveNavbarLanguage(undefined).code, 'en');
});
