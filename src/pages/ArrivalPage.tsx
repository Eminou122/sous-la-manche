import { useNavigate } from 'react-router'
import { engine, useEngine, useT } from '../app/engine'
import { Art } from '../app/Art'
import { ChronosLink } from '../app/ChronosLink'
import { formatClock } from '../lib/crossing/session'
import { huntComplete, quizScore } from '../lib/museum/progress'
import { TREASURE } from '../content/hunt'
import { pick } from '../content/localized'

export function ArrivalPage() {
  const t = useT()
  const { completed, elapsedMs, progress, language } = useEngine()
  const navigate = useNavigate()
  const again = () => {
    engine.startCrossing()
    navigate('/crossing')
  }
  const word = pick(TREASURE, language)
  const stats = [
    { value: `${progress.visited.length}/6`, label: t('arrival.stat.rooms'), full: t('arrival.rooms', { n: progress.visited.length }) },
    { value: `${quizScore(progress)}/6`, label: t('arrival.stat.quiz'), full: t('arrival.quiz', { n: quizScore(progress) }) },
    { value: `${progress.solved}/5`, label: t('arrival.stat.hunt'), full: t('arrival.hunt', { n: progress.solved }) },
  ]
  return (
    <section className="flex flex-col gap-3">
      <div>
        <p className="eyebrow">Coquelles · France</p>
        <h1 className="mt-0.5 text-[28px] font-semibold leading-tight">{t('arrival.title')}</h1>
        <p className="mt-1 text-[15px] text-sub" data-testid="arrival-state" data-completed={completed}>
          {completed ? t('arrival.done', { time: formatClock(elapsedMs) }) : t('arrival.notYet')}
        </p>
      </div>
      {completed && (
        <>
          <section className="card rise overflow-hidden" data-testid="souvenir">
            <h2 className="sr-only">{t('arrival.souvenir')}</h2>
            <Art name="arrival" className="w-full" />
            <div className="flex justify-between px-3.5 py-2.5 text-[13px]">
              <span className="flex flex-col"><span className="text-sub">{t('arrival.from')}</span><span className="font-semibold">Folkestone</span></span>
              <span className="flex flex-col items-end"><span className="text-sub">{t('arrival.title')}</span><span className="font-semibold">Coquelles</span></span>
            </div>
            <div aria-hidden="true" className="mx-3.5 border-t border-dashed border-line" />
            <ul className="grid grid-cols-3 divide-x divide-line py-3">
              {stats.map(({ value, label, full }) => (
                <li key={label} className="flex flex-col items-center gap-0.5 px-1 text-center">
                  <span aria-hidden="true" className="font-mono text-[22px] font-semibold">{value}</span>
                  <span aria-hidden="true" className="text-xs text-sub">{label}</span>
                  <span className="sr-only">{full}</span>
                </li>
              ))}
            </ul>
            {huntComplete(progress) && (
              <div className="flex items-center justify-between gap-3 border-t border-line px-3.5 py-3">
                <p className="text-[13px] text-sub">{t('arrival.treasure', { word })}</p>
                <span aria-hidden="true" className="flex gap-1">
                  {[...word].map((l, i) => (
                    <span key={i} className="flex h-9 w-[30px] items-center justify-center rounded-lg bg-primary font-mono text-base font-semibold text-primary-fg">{l}</span>
                  ))}
                </span>
              </div>
            )}
          </section>
          <button type="button" onClick={again} className="btn btn-primary w-full">{t('arrival.again')}</button>
        </>
      )}
      <ChronosLink />
    </section>
  )
}
