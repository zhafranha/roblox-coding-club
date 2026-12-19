import { Globe } from 'lucide-react'
import { useLocale, selectLanguage } from './locale'
export function LanguageSwitcher() {
  const locale = useLocale()
  return (
    <label className="language-picker">
      <Globe aria-hidden size={18} />
      <select
        aria-label={locale === 'en' ? 'Language' : 'Bahasa'}
        value={locale}
        onChange={(e) => selectLanguage(e.target.value === 'id' ? 'id' : 'en')}
      >
        <option lang="en" value="en">
          English
        </option>
        <option lang="id" value="id">
          Bahasa Indonesia
        </option>
      </select>
      <span aria-hidden>{locale.toUpperCase()}</span>
    </label>
  )
}
