import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import english from './en.json'
import messages from './id.json'
export type Locale = 'en' | 'id'
export const preferenceKey = 'coding-club:language'
export function preference(): Locale {
  try {
    return localStorage.getItem(preferenceKey) === 'id' ? 'id' : 'en'
  } catch {
    return 'en'
  }
}
void i18n.use(initReactI18next).init({
  lng: preference(),
  fallbackLng: 'en',
  supportedLngs: ['en', 'id'],
  keySeparator: false,
  nsSeparator: false,
  initAsync: false,
  resources: { en: { translation: english }, id: { translation: messages } },
  interpolation: { escapeValue: false },
})
export function language(): Locale {
  return i18n.language === 'id' ? 'id' : 'en'
}
export function selectLanguage(value: Locale) {
  try {
    localStorage.setItem(preferenceKey, value)
  } catch {
    /* Session-only preference. */
  }
  void i18n.changeLanguage(value)
}
export function useLocale() {
  useTranslation()
  return language()
}
export function msg(key: keyof typeof english, values?: Record<string, string | number>) {
  return i18n.t(key, { ...values, defaultValue: key })
}
export function translated(value: string) {
  return Object.hasOwn(messages, value) ? msg(value as keyof typeof english) : value
}
