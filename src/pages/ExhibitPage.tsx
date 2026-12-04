import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, Check, Lightbulb, Star, X } from 'lucide-react'
import { buzz } from '../app/buzz'
import { engine, useEngine, useT } from '../app/engine'
import { Art } from '../app/Art'
import { EXHIBIT_ART, ExhibitIcon } from '../app/ExhibitIcon'
import { EXHIBITS } from '../content/exhibits'
import { pick } from '../content/localized'
import { isQuizCorrect } from '../lib/museum/progress'

export function ExhibitPage() {
  const { exhibitId } = useParams()
  const t = useT()
  const { language, progress } = useEngine()
  const index = EXHIBITS.findIndex((e) => e.id === exhibitId)
  const exhibit = EXHIBITS[index]
  const [tried, setTried] = useState<number[]>([])

  useEffect(() => {
    setTried([])
    if (exhibitId) engine.visitExhibit(exhibitId)
  }, [exhibitId])

  if (!exhibit) {
    return (
      <section>
        <h1 className="text-[24px] font-semibold">{t('exhibit.notFound')}</h1>
        <p className="mt-2 text-sub">{t('exhibit.notFoundText')}</p>
        <p className="mt-4"><Link to="/crossing/museum" className="underline">{t('exhibit.back')}</Link></p>
      </section>
    )
  }

  const solved = isQuizCorrect(progress, exhibit.id)
  const chosen = progress.quiz[exhibit.id]
  const starred = progress.stars.includes(exhibit.id)
  const wrong = !solved && tried.length > 0
  const answer = (choice: number) => {
    engine.answerQuiz(exhibit.id, choice)
    setTried((list) => [...list, choice])
    buzz(choice === exhibit.quiz.answer ? 40 : [30, 60, 30])
  }
  const prev = EXHIBITS[index - 1]
  const next = EXHIBITS[index + 1]

  return (
    <article className="flex flex-col gap-3">
      <p><Link to="/crossing/museum" className="inline-flex min-h-8 items-center gap-1 text-sm text-sub hover:text-fg"><ArrowLeft aria-hidden="true" size={14} /> {t('exhibit.back')}</Link></p>
      <header className="card overflow-hidden">
        <Art name={EXHIBIT_ART[exhibit.icon]} className="w-full" />
        <div className="flex items-start gap-3 p-3.5">
          <ExhibitIcon name={exhibit.icon} />
          <div>
            <h1 className="text-[24px] font-semibold leading-tight">{pick(exhibit.title, language)}</h1>
            <p className="mt-0.5 text-[15px] text-sub">{pick(exhibit.tagline, language)}</p>
            <p className="mt-1.5 text-[13px] font-medium text-sub">{t('exhibit.room', { n: index + 1, minutes: exhibit.minutes })}</p>
          </div>
        </div>
      </header>

      <div className="card divide-y divide-line">
        {exhibit.sections.map((section, i) => (
          <section key={section.heading.fr} className="flex gap-3 p-3.5">
            <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs font-semibold text-sub">{i + 1}</span>
            <div>
              <h2 className="text-[16px] font-semibold">{pick(section.heading, language)}</h2>
              <p className="mt-1 text-[15px] leading-relaxed text-sub">{pick(section.body, language)}</p>
            </div>
          </section>
        ))}
      </div>

      <aside className="flex gap-3 rounded-[14px] bg-warm-soft p-3.5">
        <Lightbulb aria-hidden="true" size={20} className="shrink-0 text-warm" />
        <div>
          <h2 className="text-sm font-semibold text-warm">{t('exhibit.fact')}</h2>
          <p className="mt-0.5 text-[15px]">{pick(exhibit.fact, language)}</p>
        </div>
      </aside>

      <section className="card flex flex-col gap-3 p-4" data-testid="quiz" data-solved={solved}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-primary">{t('exhibit.quiz')}</h2>
          <span className="flex items-center gap-1.5 text-xs font-medium text-sub">
            <Star aria-hidden="true" size={13} className="fill-current text-warm" /> {t('exhibit.starRule')}
          </span>
        </div>
        <p className="text-[19px] font-semibold leading-snug tracking-tight">{pick(exhibit.quiz.question, language)}</p>
        <div className="flex flex-col gap-2.5">
          {exhibit.quiz.choices.map((choice, i) => {
            const right = solved && i === exhibit.quiz.answer
            const bad = !right && (tried.includes(i) || (chosen === i && !solved))
            const look = right ? 'border-2 border-ok bg-ok-soft' : bad ? `border-2 border-bad bg-bad-soft ${tried.at(-1) === i ? 'shake' : ''}` : solved ? 'border-line bg-card opacity-55' : 'border-line bg-card hover:border-primary hover:bg-primary-soft'
            return (
              <button key={choice.fr} type="button" onClick={() => answer(i)} disabled={solved || bad} aria-pressed={chosen === i || tried.includes(i)}
                className={`flex min-h-[54px] items-center gap-3 rounded-[14px] border px-3 py-2 text-left text-base font-medium transition ${look}`}>
                <span aria-hidden="true" className={`flex size-[30px] shrink-0 items-center justify-center rounded-[9px] text-sm font-semibold ${right ? 'bg-ok text-card' : bad ? 'bg-bad text-card' : 'bg-muted text-sub'}`}>
                  {right ? <Check size={16} strokeWidth={2.6} /> : bad ? <X size={16} strokeWidth={2.6} /> : 'ABCD'[i]}
                </span>
                <span className="flex-1">{pick(choice, language)}</span>
              </button>
            )
          })}
        </div>
        <div role="status" aria-live="polite">
          {wrong && <p className="rise rounded-xl bg-bad-soft p-3 text-[15px]">{t('exhibit.wrong')}</p>}
          {solved && (
            <div className="rise flex items-start gap-3 rounded-xl bg-ok-soft p-3">
              <span aria-hidden="true" className={`pop flex size-9 shrink-0 items-center justify-center rounded-xl ${starred ? 'bg-warm-soft text-warm' : 'bg-muted text-sub'}`}>
                <Star size={20} className="fill-current" />
              </span>
              <div>
                <p className="text-[15px] font-semibold">{t(starred ? 'exhibit.star' : 'exhibit.noStar')}</p>
                <p className="mt-0.5 text-sm text-sub">{pick(exhibit.quiz.explanation, language)}</p>
              </div>
            </div>
          )}
        </div>
        <p className="text-xs text-sub">{t('exhibit.starsLabel', { n: progress.stars.length })}</p>
      </section>

      <nav aria-label={t('museum.title')} className="grid grid-cols-2 gap-2">
        {prev ? <Link to={`/crossing/museum/${prev.id}`} className="btn justify-start text-left text-sm"><ArrowLeft aria-hidden="true" size={16} className="shrink-0" /> {t('exhibit.prev', { title: pick(prev.title, language) })}</Link> : <span />}
        {next && <Link to={`/crossing/museum/${next.id}`} className="btn btn-primary justify-end text-right text-sm">{t('exhibit.next', { title: pick(next.title, language) })} <ArrowRight aria-hidden="true" size={16} className="shrink-0" /></Link>}
      </nav>
    </article>
  )
}
