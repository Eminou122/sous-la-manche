import { Link, useNavigate } from 'react-router'
import { Landmark, Search, WifiOff } from 'lucide-react'
import { engine, useEngine, useT } from '../app/engine'
import { Portal } from '../app/Portal'
import type { MessageKey } from '../lib/localization/messages'

const FEATURES: { icon: typeof Landmark; title: MessageKey; body: MessageKey }[] = [
  { icon: Landmark, title: 'home.museum.title', body: 'home.museum.body' },
  { icon: Search, title: 'home.hunt.title', body: 'home.hunt.body' },
  { icon: WifiOff, title: 'home.offline.title', body: 'home.offline.body' },
]

export function HomePage() {
  const t = useT()
  const { active } = useEngine()
  const navigate = useNavigate()
  const start = () => {
    engine.startCrossing()
    navigate('/crossing')
  }
  return (
    <div>
      <section className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr]">
        <div className="rise">
          <p className="eyebrow">{t('home.eyebrow')}</p>
          <h1 className="text-gradient mt-4 text-5xl font-bold leading-[1.05] sm:text-7xl">{t('home.title')}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-sand/85">{t('home.tagline')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {active ? (
              <Link to="/crossing" className="btn btn-primary">{t('home.resume')}</Link>
            ) : (
              <button type="button" onClick={start} className="btn btn-primary">{t('home.start')}</button>
            )}
            <Link to="/prepare" className="btn">{t('home.prepare')}</Link>
          </div>
        </div>
        <Portal className="glass aspect-square w-full max-w-md justify-self-center rounded-full!" rings={7}>
          <span aria-hidden="true" className="float h-16 w-16 rounded-full bg-glow/80 shadow-[0_0_80px_20px_rgba(103,232,249,0.45)]" />
        </Portal>
      </section>
      <ul className="mt-16 grid gap-4 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, body }, i) => (
          <li key={title} className="glass rise p-6" style={{ animationDelay: `${0.15 * (i + 1)}s` }}>
            <Icon aria-hidden="true" className="text-glow" />
            <h2 className="mt-3 text-xl font-semibold">{t(title)}</h2>
            <p className="mt-2 text-sand/80">{t(body)}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
