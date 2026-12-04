import { Link } from 'react-router'
import { Check, Clock, Sparkles, WifiOff } from 'lucide-react'
import { useEngine, useT } from '../app/engine'
import { ExhibitArt } from '../app/ExhibitIcon'
import { EXHIBITS } from '../content/exhibits'
import { pick } from '../content/localized'
import { formatClock } from '../lib/crossing/session'

export function MuseumPage() {
  const t = useT()
  const { language, progress, active, remainingMs, base, huntOpen } = useEngine()
  return (
    <section>
      <p className="eyebrow">02 · {t('nav.museum')}</p>
      <h1 className="mt-3 text-4xl font-bold">{t('museum.title')}</h1>
      <p className="mt-3 max-w-2xl text-lg text-sand/85">{t('museum.intro')}</p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <p data-testid="museum-progress">{t('museum.progress', { n: progress.visited.length })}</p>
        {active && <p className="flex items-center gap-1"><Clock aria-hidden="true" size={14} /> {t('museum.remaining', { time: formatClock(remainingMs) })}</p>}
      </div>
      {active && base === 'offline' && (
        <p data-testid="museum-offline" className="glass mt-4 flex items-center gap-2 border-glow/40 p-4">
          <WifiOff aria-hidden="true" size={18} /> {t('museum.offline')}
        </p>
      )}
      {active && huntOpen && (
        <p className="mt-3">
          <Link to="/crossing/hunt" className="inline-flex items-center gap-2 font-semibold underline">
            <Sparkles aria-hidden="true" size={18} /> {t('museum.huntTeaser')}
          </Link>
        </p>
      )}
      <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {EXHIBITS.map((exhibit, i) => {
          const visited = progress.visited.includes(exhibit.id)
          return (
            <li key={exhibit.id}>
              <Link to={`/crossing/museum/${exhibit.id}`} data-exhibit={exhibit.id} data-visited={visited}
                className="glass group flex h-full flex-col overflow-hidden p-0 transition hover:-translate-y-1 hover:border-glow/60">
                <ExhibitArt name={exhibit.icon} className="aspect-[16/9] rounded-none" />
                <span className="flex flex-1 flex-col p-5">
                  <span className="eyebrow">{t('museum.room', { n: i + 1 })} · {t('museum.minutes', { n: exhibit.minutes })}</span>
                  <span className="mt-1 text-xl font-semibold">{pick(exhibit.title, language)}</span>
                  <span className="mt-1 text-sm text-sand/80">{pick(exhibit.tagline, language)}</span>
                  {visited && <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-glow"><Check aria-hidden="true" size={14} /> {t('museum.visited')}</span>}
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
