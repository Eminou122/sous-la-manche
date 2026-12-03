import { NavLink, Outlet } from 'react-router'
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
    <div data-atmosphere={tunnel ? 'tunnel' : 'normal'} className={`min-h-dvh transition-colors ${tunnel ? 'bg-navy text-sand' : 'bg-sand text-navy'}`}>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-navy focus:p-2 focus:text-sand">
        {t('skip')}
      </a>
      <header className="border-b border-current/10 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav aria-label={t('nav.label')}>
            <ul className="flex flex-wrap gap-4">
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end className={({ isActive }) => (isActive ? 'font-bold underline' : 'underline-offset-4 hover:underline')}>
                    {t(item.label)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <LanguageSwitcher />
        </div>
        <StatusBar />
        <CrossingRuntime />
      </header>
      <main id="contenu" className="mx-auto max-w-3xl p-4 pb-32">
        <Outlet />
      </main>
    </div>
  )
}
