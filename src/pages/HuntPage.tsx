import { useState } from 'react'
import { Link } from 'react-router'
import { Lock, Search, Trophy } from 'lucide-react'
import { engine, useEngine, useT } from '../app/engine'
import { Art } from '../app/Art'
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
    <section data-testid="hunt" data-state={state} data-solved={solved} className="flex flex-col gap-3">
      <div>
        <p className="eyebrow">{t('nav.hunt')}</p>
        <h1 className="mt-0.5 text-[28px] font-semibold leading-tight">{t('hunt.title')}</h1>
      </div>

      {state === 'no-crossing' && <p className="card p-3.5 text-sub">{t('hunt.noCrossing')}</p>}
      {state === 'locked' && (
        <div className="card overflow-hidden">
          <div className="flex justify-center bg-muted pt-3"><Art name="family" className="w-full max-w-[220px]" /></div>
          <p className="flex items-start gap-2.5 p-3.5 text-[15px]"><Lock aria-hidden="true" className="mt-0.5 shrink-0 text-sub" size={16} /> {t('hunt.locked')}</p>
        </div>
      )}

      {(state === 'playing' || state === 'done' || state === 'ended') && (
        <div className="card relative overflow-hidden p-3.5">
          <Art name="hunt" className="pointer-events-none absolute inset-x-0 top-0 w-full opacity-70" />
          <div className="relative">
            <p className="text-[15px] text-sub">{t('hunt.intro')}</p>
            <div className="mt-3" role="img" aria-label={t('hunt.wordLabel', { letters: letters.join(' ') })}>
              <p aria-hidden="true" className="eyebrow">{t('hunt.word')}</p>
              <div aria-hidden="true" className="mt-1.5 flex gap-1.5">
                {letters.map((letter, i) => (
                  <span key={i} className={`flex h-12 w-10 items-center justify-center rounded-[10px] font-mono text-2xl font-semibold ${letter === '_' ? 'border-2 border-dashed border-line bg-card' : 'rise bg-primary text-primary-fg'}`}>
                    {letter === '_' ? '' : letter}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {state === 'playing' && (
        <div className="card p-3.5" data-testid="clue" data-index={solved}>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-sub">
            <Search aria-hidden="true" size={16} className="text-primary" /> {t('hunt.clue', { n: solved + 1 })}
          </h2>
          <div className="mt-1.5 flex gap-1" aria-hidden="true">
            {CLUES.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full ${i < solved ? 'bg-primary' : i === solved ? 'bg-primary/40' : 'bg-muted'}`} />)}
          </div>
          <p className="mt-3 text-[17px] leading-snug font-medium">{pick(CLUES[solved].riddle, language)}</p>
          <div className="mt-3 flex flex-col gap-2">
            {CLUES[solved].choices.map((choice, i) => (
              <button key={`${solved}-${i}`} type="button" onClick={() => answer(i)} className="choice">
                {pick(choice, language)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div role="status" className="text-[15px]">
        {feedback?.kind === 'correct' && state !== 'done' && <p className="rounded-xl bg-primary-soft p-3">{t('hunt.correct', { letter: feedback.letter })}</p>}
        {feedback?.kind === 'wrong' && state === 'playing' && (
          <p className="rounded-xl bg-warm-soft p-3">
            {t('hunt.wrong', { room: roomTitle(feedback.exhibitId) })}{' '}
            <Link to={`/crossing/museum/${feedback.exhibitId}`} className="font-semibold text-warm underline">{t('hunt.visitRoom', { room: roomTitle(feedback.exhibitId) })}</Link>
          </p>
        )}
        {state === 'done' && (
          <p data-testid="treasure" className="card rise flex items-start gap-3 border-warm/40 bg-warm-soft p-3.5 text-[17px] font-semibold">
            <Trophy aria-hidden="true" className="mt-0.5 shrink-0 text-warm" size={24} /> {t('hunt.done', { word })}
          </p>
        )}
        {state === 'ended' && <p className="card p-3.5">{t('hunt.ended', { n: solved })}</p>}
      </div>
    </section>
  )
}
