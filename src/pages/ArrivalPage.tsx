import { useNavigate } from 'react-router'
import { engine, useEngine, useT } from '../app/engine'
import { formatClock } from '../lib/crossing/session'

export function ArrivalPage() {
  const t = useT()
  const { completed, elapsedMs } = useEngine()
  const navigate = useNavigate()
  const again = () => {
    engine.startCrossing()
    navigate('/crossing')
  }
  return (
    <section>
      <h1 className="text-2xl font-bold">{t('arrival.title')}</h1>
      <p className="mt-2" data-testid="arrival-state" data-completed={completed}>
        {completed ? t('arrival.done', { time: formatClock(elapsedMs) }) : t('arrival.notYet')}
      </p>
      {completed && (
        <button type="button" onClick={again} className="mt-4 rounded border border-current bg-navy px-4 py-2 text-sand">{t('arrival.again')}</button>
      )}
    </section>
  )
}
