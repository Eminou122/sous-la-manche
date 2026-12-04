import { useEffect } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { Landmark, Search, TrainFront } from 'lucide-react'
import { StatusBar } from './StatusBar'
import { CrossingRuntime } from './CrossingRuntime'
import { LanguageSwitcher } from './LanguageSwitcher'
import { useEngine, useT } from './engine'
import type { MessageKey } from '../lib/localization/messages'

/**
 * Passenger tabs: only the three things a passenger does during the crossing.
 * Home is the header logo; /arrival opens by itself at 35:00 and from the crossing page;
 * /prepare is reached from home; /jury is deliberately absent (spec v1.1 §3).
 */
const NAV: { to: string; label: MessageKey; icon: typeof TrainFront }[] = [
  { to: '/crossing', label: 'nav.crossing', icon: TrainFront },
  { to: '/crossing/museum', label: 'nav.museum', icon: Landmark },
  { to: '/crossing/hunt', label: 'nav.hunt', icon: Search },
]

export function Layout() {
  const t = useT()
  const { tunnel, degradedOverlay } = useEngine()
  const wide = useLocation().pathname === '/jury'
  // The phone's browser bar follows the atmosphere (light ground by day, navy in the tunnel).
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim())
  }, [tunnel])
  return (
    <div data-atmosphere={tunnel ? 'tunnel' : 'normal'} className="min-h-dvh bg-canvas text-fg">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-primary focus:p-2 focus:text-primary-fg">
        {t('skip')}
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className={`mx-auto flex items-center justify-between gap-3 px-4 py-2.5 ${wide ? 'max-w-6xl' : 'max-w-2xl'}`}>
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-fg">
              <TrainFront size={17} />
            </span>
            <span className="flex min-w-0 flex-col whitespace-nowrap leading-tight">
              <span className="text-[15px] font-semibold tracking-tight">Sous la Manche</span>
              <span className="truncate text-xs text-sub">Folkestone → Coquelles</span>
            </span>
          </Link>
          <LanguageSwitcher />
        </div>
        <div className={`mx-auto px-4 pb-2 ${wide ? 'max-w-6xl' : 'max-w-2xl'}`}>
          <StatusBar />
        </div>
        {/* Under the status badges, inside the sticky header: it never hides the app name or the language switch. */}
        {degradedOverlay && (
          <div data-testid="degraded-overlay" className="bg-signal px-4 py-1.5 text-center text-sm font-semibold text-[#1c1100]">
            {t('overlay.degraded')}
          </div>
        )}
      </header>
      <div className={`mx-auto px-4 ${wide ? 'max-w-6xl' : 'max-w-2xl'}`}>
        <CrossingRuntime />
      </div>
      <main id="contenu" className={`mx-auto px-4 pt-4 pb-28 ${wide ? 'max-w-6xl' : 'max-w-2xl'}`}>
        <Outlet />
      </main>
      {/* New pages open at the top; Back returns to where the reader was. */}
      <ScrollRestoration />
      <nav aria-label={t('nav.label')} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
        <ul className="mx-auto grid max-w-2xl grid-cols-3 gap-1 px-2 py-1.5">
          {NAV.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} end
                className={({ isActive }) => `flex h-full flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-center text-[11px] leading-tight transition ${isActive ? 'bg-primary-soft font-semibold text-primary' : 'text-sub hover:text-fg'}`}>
                <Icon aria-hidden="true" size={20} strokeWidth={1.9} />
                {t(label)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
