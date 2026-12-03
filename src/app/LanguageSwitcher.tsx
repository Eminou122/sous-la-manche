import { engine, useEngine, useT } from './engine'
import { LANGS } from '../lib/localization/language'

const NAMES = { fr: 'Français', en: 'English' } as const

export function LanguageSwitcher() {
  const { language } = useEngine()
  const t = useT()
  return (
    <div role="group" aria-label={t('lang.label')} className="flex rounded-full border border-white/15 p-0.5 text-sm md:order-last">
      {LANGS.map((lang) => (
        <button key={lang} type="button" lang={lang} aria-pressed={language === lang} onClick={() => engine.setLanguage(lang)}
          className={`rounded-full px-3 py-1 transition ${language === lang ? 'bg-glow font-semibold text-abyss' : 'hover:bg-white/10'}`}>
          {NAMES[lang]}
        </button>
      ))}
    </div>
  )
}
