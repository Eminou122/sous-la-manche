import { Link } from 'react-router'
import { Check, Clock, Sparkles, Star, WifiOff } from 'lucide-react'
import { useEngine, useT } from '../app/engine'
import { Art } from '../app/Art'
import { ExhibitIcon } from '../app/ExhibitIcon'
import { EXHIBITS } from '../content/exhibits'
import { pick } from '../content/localized'
import { formatClock } from '../lib/crossing/session'

export function MuseumPage() {
  const t = useT()
  const { language, progress, active, remainingMs, base, huntOpen } = useEngine()
  const visitedCount = progress.visited.length
  return (
    <section className="flex flex-col gap-3">
      <div>
        <p className="eyebrow">{t('nav.museum')}</p>
        <h1 className="mt-0.5 text-[28px] font-semibold leading-tight">{t('museum.title')}</h1>
      </div>
      <div className="card flex items-center gap-3 p-3">
        <Art name="museum" className="w-[84px] shrink-0 overflow-hidden rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-sub">{t('museum.intro')}</p>
          <p data-testid="museum-progress" className="mt-1.5 text-sm font-medium">{t('museum.progress', { n: visitedCount })}</p>
          <div className="mt-1.5 h-1.5 rounded-full bg-muted" aria-hidden="true">
            <div className="h-full rounded-full bg-primary" style={{ width: `${(visitedCount / EXHIBITS.length) * 100}%` }} />
          </div>
        </div>
      </div>
      {active && (
        <div className="flex flex-wrap gap-1.5">
          <p className="badge text-sub"><Clock aria-hidden="true" size={13} /> {t('museum.remaining', { time: formatClock(remainingMs) })}</p>
        </div>
      )}
      {active && base === 'offline' && (
        <p data-testid="museum-offline" className="flex items-center gap-2 rounded-xl bg-primary-soft p-3 text-sm">
          <WifiOff aria-hidden="true" size={16} className="shrink-0 text-primary" /> {t('museum.offline')}
        </p>
      )}
      {active && huntOpen && (
        <Link to="/crossing/hunt" className="flex items-center gap-2 rounded-xl bg-warm-soft p-3 text-sm font-semibold text-warm">
          <Sparkles aria-hidden="true" size={16} className="shrink-0" /> {t('museum.huntTeaser')}
        </Link>
      )}
      <ol className="grid grid-cols-2 gap-2">
        {EXHIBITS.map((exhibit, i) => {
          const visited = progress.visited.includes(exhibit.id)
          return (
            <li key={exhibit.id}>
              <Link to={`/crossing/museum/${exhibit.id}`} data-exhibit={exhibit.id} data-visited={visited}
                className="card flex h-full flex-col gap-1.5 p-3 transition hover:border-primary">
                <span className="flex items-center justify-between">
                  <ExhibitIcon name={exhibit.icon} />
                  <span className="flex items-center gap-1">
                  {progress.stars.includes(exhibit.id) && <span className="flex size-5 items-center justify-center rounded-full bg-warm-soft text-warm"><Star aria-hidden="true" size={12} className="fill-current" /><span className="sr-only">{t('museum.star')}</span></span>}
                  {visited && <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-fg"><Check aria-hidden="true" size={12} strokeWidth={3} /><span className="sr-only">{t('museum.visited')}</span></span>}
                  </span>
                </span>
                <span className="text-xs text-sub">{t('museum.room', { n: i + 1 })} · {t('museum.minutes', { n: exhibit.minutes })}</span>
                <span className="text-[15px] font-semibold leading-snug">{pick(exhibit.title, language)}</span>
                <span className="line-clamp-2 text-[13px] text-sub">{pick(exhibit.tagline, language)}</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
