import { useState } from 'react'
import { Link } from 'react-router'
import { Lock, Search, Trophy } from 'lucide-react'
import { engine, useEngine, useT } from '../app/engine'
import { CLUES, TREASURE } from '../content/hunt'
import { findExhibit } from '../content/exhibits'
import { pick } from '../content/localized'
import { huntComplete } from '../lib/museum/progress'

type Feedback = { kind: 'correct'; letter: string } | { kind: 'wrong'; exhibitId: string } | null

export function HuntPage() {
  const t = useT()
  const { language, progress, active, completed, huntOpen } = useEngine()
  const [feedback, setFeedback] = useState<Feedback>(null)
  const solved = progress.solved
  const word = pick(TREASURE, language)
  const letters = [...word].map((letter, i) => (i < solved ? letter : '_'))
  const state = !active && !completed ? 'no-crossing' : !huntOpen ? 'locked' : huntComplete(progress) ? 'done' : completed ? 'ended' : 'playing'

  const answer = (choice: number) => {
    const clue = CLUES[solved]
    setFeedback(engine.solveClue(solved, choice) ? { kind: 'correct', letter: pick(clue.letter, language) } : { kind: 'wrong', exhibitId: clue.exhibitId })
  }
  const roomTitle = (id: string) => pick(findExhibit(id)!.title, language)

  return (
    <section data-testid="hunt" data-state={state} data-solved={solved}>
      <p className="eyebrow">03 · {t('nav.hunt')}</p>
      <h1 className="mt-3 text-4xl font-bold">{t('hunt.title')}</h1>

      {state === 'no-crossing' && <p className="glass mt-6 max-w-2xl p-5">{t('hunt.noCrossing')}</p>}
      {state === 'locked' && (
        <p className="glass mt-6 flex max-w-2xl items-start gap-3 p-5"><Lock aria-hidden="true" className="mt-1 shrink-0" size={18} /> {t('hunt.locked')}</p>
      )}

      {(state === 'playing' || state === 'done' || state === 'ended') && (
        <>
          <p className="mt-3 max-w-2xl text-lg text-sand/85">{t('hunt.intro')}</p>
          <div className="mt-6" role="img" aria-label={t('hunt.wordLabel', { letters: letters.join(' ') })}>
            <p aria-hidden="true" className="eyebrow">{t('hunt.word')}</p>
            <div aria-hidden="true" className="mt-2 flex gap-2 sm:gap-3">
              {letters.map((letter, i) => (
                <span key={i} className={`flex h-16 w-12 items-center justify-center rounded-xl border-2 font-mono text-3xl font-bold sm:h-20 sm:w-16 sm:text-4xl ${letter === '_' ? 'border-dashed border-white/25' : 'rise border-glow text-glow shadow-[0_0_24px_-4px_rgba(103,232,249,0.7)]'}`}>
                  {letter === '_' ? '' : letter}
                </span>
              ))}
            </div>
          </div>
        </>
      )}

      {state === 'playing' && (
        <div className="glass mt-8 max-w-2xl p-6" data-testid="clue" data-index={solved}>
          <h2 className="flex items-center gap-2 text-xl font-semibold"><Search aria-hidden="true" size={20} className="text-glow" /> {t('hunt.clue', { n: solved + 1 })}</h2>
          <p className="mt-3 text-xl leading-relaxed">{pick(CLUES[solved].riddle, language)}</p>
          <div className="mt-3 flex flex-col gap-2">
            {CLUES[solved].choices.map((choice, i) => (
              <button key={`${solved}-${i}`} type="button" onClick={() => answer(i)} className="choice">
                {pick(choice, language)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div role="status" className="mt-5 max-w-2xl">
        {feedback?.kind === 'correct' && state !== 'done' && <p>{t('hunt.correct', { letter: feedback.letter })}</p>}
        {feedback?.kind === 'wrong' && state === 'playing' && (
          <p>
            {t('hunt.wrong', { room: roomTitle(feedback.exhibitId) })}{' '}
            <Link to={`/crossing/museum/${feedback.exhibitId}`} className="underline">{t('hunt.visitRoom', { room: roomTitle(feedback.exhibitId) })}</Link>
          </p>
        )}
        {state === 'done' && (
          <p data-testid="treasure" className="glass rise mt-4 flex items-start gap-3 border-gold/60 p-6 text-xl font-semibold shadow-[0_0_60px_-15px_rgba(245,201,122,0.7)]">
            <Trophy aria-hidden="true" className="float mt-1 shrink-0 text-gold" size={32} /> {t('hunt.done', { word })}
          </p>
        )}
        {state === 'ended' && <p>{t('hunt.ended', { n: solved })}</p>}
      </div>
    </section>
  )
}
