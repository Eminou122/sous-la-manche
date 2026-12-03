import { NavLink, Outlet } from 'react-router'
import { StatusBar } from './StatusBar'

/** Passenger navigation. /jury is deliberately absent (spec v1.1 §3). */
const NAV = [
  { to: '/', label: 'Accueil' },
  { to: '/prepare', label: 'Préparer' },
  { to: '/crossing', label: 'Traversée' },
  { to: '/crossing/museum', label: 'Musée' },
  { to: '/crossing/hunt', label: 'Chasse au trésor' },
  { to: '/arrival', label: 'Arrivée' },
]

export function Layout() {
  return (
    <div className="min-h-dvh bg-sand text-navy">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-navy focus:p-2 focus:text-sand">
        Aller au contenu
      </a>
      <header className="border-b border-navy/10 px-4 py-3">
        <nav aria-label="Navigation principale">
          <ul className="flex flex-wrap gap-4">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end className={({ isActive }) => (isActive ? 'font-bold underline' : 'underline-offset-4 hover:underline')}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <StatusBar />
      </header>
      <main id="contenu" className="mx-auto max-w-3xl p-4">
        <Outlet />
      </main>
    </div>
  )
}
