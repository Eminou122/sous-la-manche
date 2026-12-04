import { Link, NavLink, Outlet } from 'react-router'
import { StatusBar } from './StatusBar'
import { CrossingRuntime } from './CrossingRuntime'
import { LanguageSwitcher } from './LanguageSwitcher'
import { useEngine, useT } from './engine'
import type { MessageKey } from '../lib/localization/messages'

/** Passenger navigation. /jury is deliberately absent (spec v1.1 §3). */
const NAV: { to: string; label: MessageKey }[] = [
  { to: '/', label: 'nav.home' },
  { to: '/prepare', label: 'nav.prepare' },
  { to: '/crossing', label: 'nav.crossing' },
  { to: '/crossing/museum', label: 'nav.museum' },
  { to: '/crossing/hunt', label: 'nav.hunt' },
  { to: '/arrival', label: 'nav.arrival' },
]

export function Layout() {
  const t = useT()
  const { tunnel } = useEngine()
  return (
    <div data-atmosphere={tunnel ? 'tunnel' : 'normal'} className="min-h-dvh text-sand">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-sand focus:p-2 focus:text-abyss">
        {t('skip')}
      </a>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-abyss/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-[0.2em] uppercase" aria-label="Sous la Manche">
            <span aria-hidden="true" className="relative inline-block h-7 w-7 rounded-full border-2 border-glow shadow-[0_0_14px_rgba(103,232,249,0.7)]">
              <span className="absolute inset-1.5 rounded-full border border-glow/70" />
            </span>
            <span aria-hidden="true" className="text-sm">Sous la Manche</span>
          </Link>
          <LanguageSwitcher />
          <nav aria-label={t('nav.label')} className="w-full overflow-x-auto md:w-auto">
            <ul className="flex gap-1 text-sm">
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end
                    className={({ isActive }) => `block whitespace-nowrap rounded-full px-3 py-1.5 transition ${isActive ? 'bg-white/10 font-semibold text-glow' : 'hover:bg-white/5'}`}>
                    {t(item.label)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-2">
          <StatusBar />
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4">
        <CrossingRuntime />
      </div>
      <main id="contenu" className="mx-auto max-w-6xl px-4 pt-8 pb-36">
        <Outlet />
      </main>
    </div>
  )
}
