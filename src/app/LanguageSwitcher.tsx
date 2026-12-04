import { engine, useEngine, useT } from './engine'
import { LANGS } from '../lib/localization/language'

const NAMES = { fr: 'Français', en: 'English' } as const

export function LanguageSwitcher() {
  const { language } = useEngine()
  const t = useT()
  return (
    <div role="group" aria-label={t('lang.label')} className="flex rounded-lg border border-line bg-muted p-0.5 text-[13px]">
      {LANGS.map((lang) => (
        <button key={lang} type="button" lang={lang} aria-pressed={language === lang} onClick={() => engine.setLanguage(lang)}
          className={`min-h-8 rounded-md px-2.5 transition ${language === lang ? 'bg-card font-semibold shadow-sm' : 'text-sub hover:text-fg'}`}>
          {NAMES[lang]}
        </button>
      ))}
    </div>
  )
}
