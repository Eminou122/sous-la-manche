import { Link, useNavigate } from 'react-router'
import { WifiOff } from 'lucide-react'
import { engine, useEngine, useT } from '../app/engine'
import { Art } from '../app/Art'
import { ChronosLink } from '../app/ChronosLink'
import { journeyProgress } from '../lib/events/events'
import type { ArtName } from '../app/artwork'
import type { MessageKey } from '../lib/localization/messages'

const FEATURES: { art?: ArtName; title: MessageKey; body: MessageKey }[] = [
  { art: 'museum', title: 'home.museum.title', body: 'home.museum.body' },
  { art: 'map', title: 'home.hunt.title', body: 'home.hunt.body' },
  { title: 'home.offline.title', body: 'home.offline.body' },
]

export function HomePage() {
  const t = useT()
  const { session, active, elapsedMs } = useEngine()
  const navigate = useNavigate()
  const start = () => {
    engine.startCrossing()
    navigate('/crossing')
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="rise">
        <h1 className="text-[28px] font-semibold leading-tight">{t('home.title')}</h1>
        <p className="mt-1 text-[15px] text-sub">{t('home.tagline')}</p>
        <p className="mt-2 text-[13px] font-medium text-sub">{t('home.meta')}</p>
      </div>
      <section className="card rise overflow-hidden">
        <Art name="hero" className="w-full" progress={active && session ? journeyProgress(session.events, elapsedMs) : undefined} />
        <div className="flex flex-col gap-2 p-3 sm:flex-row">
          {active ? (
            <Link to="/crossing" className="btn btn-primary flex-1">{t('home.resume')}</Link>
          ) : (
            <button type="button" onClick={start} className="btn btn-primary flex-1">{t('home.start')}</button>
          )}
          <Link to="/prepare" className="btn flex-1">{t('home.prepare')}</Link>
        </div>
      </section>
      <ul className="grid gap-2">
        {FEATURES.map(({ art, title, body }) => (
          <li key={title} className="card flex items-center gap-3 p-3">
            {art ? <Art name={art} className="w-14 shrink-0 overflow-hidden rounded-[10px]" /> : (
              <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-[10px] bg-primary-soft text-primary"><WifiOff size={24} /></span>
            )}
            <span>
              <h2 className="text-[15px] font-semibold">{t(title)}</h2>
              <p className="text-sm text-sub">{t(body)}</p>
            </span>
          </li>
        ))}
      </ul>
      <ChronosLink />
    </div>
  )
}
