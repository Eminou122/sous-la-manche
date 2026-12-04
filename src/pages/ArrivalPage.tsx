import { useNavigate } from 'react-router'
import { Landmark, PartyPopper, Search, Sparkles, Trophy } from 'lucide-react'
import { engine, useEngine, useT } from '../app/engine'
import { Portal } from '../app/Portal'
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
  return (
    <section className="mx-auto max-w-3xl text-center">
      {completed && (
        <Portal className="mx-auto mb-6 h-40 w-40 rounded-full" rings={5}>
          <PartyPopper aria-hidden="true" size={52} className="float text-gold" />
        </Portal>
      )}
      <p className="eyebrow">Coquelles · France</p>
      <h1 className="text-gradient mt-3 text-5xl font-bold sm:text-6xl">{t('arrival.title')}</h1>
      <p className="mt-4 text-xl text-sand/85" data-testid="arrival-state" data-completed={completed}>
        {completed ? t('arrival.done', { time: formatClock(elapsedMs) }) : t('arrival.notYet')}
      </p>
      {completed && (
        <>
          <section className="glass rise mt-10 overflow-hidden text-left" data-testid="souvenir">
            <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-6 py-4">
              <h2 className="text-xl font-semibold">{t('arrival.souvenir')}</h2>
              <span aria-hidden="true" className="font-mono text-sm text-glow">FOLKESTONE → COQUELLES</span>
            </div>
            <ul className="grid gap-4 p-6 sm:grid-cols-3">
              <li className="flex items-center gap-3"><Landmark aria-hidden="true" className="shrink-0 text-glow" /> {t('arrival.rooms', { n: progress.visited.length })}</li>
              <li className="flex items-center gap-3"><Sparkles aria-hidden="true" className="shrink-0 text-glow" /> {t('arrival.quiz', { n: quizScore(progress) })}</li>
              <li className="flex items-center gap-3"><Search aria-hidden="true" className="shrink-0 text-glow" /> {t('arrival.hunt', { n: progress.solved })}</li>
            </ul>
            {huntComplete(progress) && (
              <p className="flex items-center gap-3 border-t border-white/10 px-6 py-4 text-lg font-semibold text-gold">
                <Trophy aria-hidden="true" className="shrink-0" /> {t('arrival.treasure', { word: pick(TREASURE, language) })}
              </p>
            )}
          </section>
          <button type="button" onClick={again} className="btn btn-primary mt-8">{t('arrival.again')}</button>
        </>
      )}
    </section>
  )
}
