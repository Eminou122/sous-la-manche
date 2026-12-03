import { engine, useEngine, useT } from './engine'
import { LANGS } from '../lib/localization/language'

const NAMES = { fr: 'Français', en: 'English' } as const

export function LanguageSwitcher() {
  const { language } = useEngine()
  const t = useT()
  return (
    <div role="group" aria-label={t('lang.label')} className="flex gap-2 text-sm">
      {LANGS.map((lang) => (
        <button key={lang} type="button" lang={lang} aria-pressed={language === lang} onClick={() => engine.setLanguage(lang)}
          className={`rounded border border-current px-2 py-0.5 ${language === lang ? 'font-bold' : ''}`}>
          {NAMES[lang]}
        </button>
      ))}
    </div>
  )
}
