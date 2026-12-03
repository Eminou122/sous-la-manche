import { Link, useNavigate } from 'react-router'
import { engine, useEngine, useT } from '../app/engine'

export function HomePage() {
  const t = useT()
  const { active } = useEngine()
  const navigate = useNavigate()
  const start = () => {
    engine.startCrossing()
    navigate('/crossing')
  }
  return (
    <section>
      <h1 className="text-2xl font-bold">{t('home.title')}</h1>
      <p className="mt-2">{t('home.intro')}</p>
      {active ? (
        <Link to="/crossing" className="mt-4 inline-block underline">{t('home.resume')}</Link>
      ) : (
        <button type="button" onClick={start} className="mt-4 rounded border border-current bg-navy px-4 py-2 text-sand">{t('home.start')}</button>
      )}
    </section>
  )
}
