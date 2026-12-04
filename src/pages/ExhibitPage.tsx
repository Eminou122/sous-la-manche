import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, Lightbulb } from 'lucide-react'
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
  const [wrong, setWrong] = useState(false)

  useEffect(() => {
    setWrong(false)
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
  const answer = (choice: number) => {
    engine.answerQuiz(exhibit.id, choice)
    setWrong(choice !== exhibit.quiz.answer)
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
            <p className="eyebrow">{t('exhibit.room', { n: index + 1, minutes: exhibit.minutes })}</p>
            <h1 className="text-[24px] font-semibold leading-tight">{pick(exhibit.title, language)}</h1>
            <p className="mt-0.5 text-[15px] text-sub">{pick(exhibit.tagline, language)}</p>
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

      <section className="card p-3.5" data-testid="quiz" data-solved={solved}>
        <h2 className="text-[16px] font-semibold">{t('exhibit.quiz')}</h2>
        <p className="mt-1 text-[15px]">{pick(exhibit.quiz.question, language)}</p>
        <div className="mt-3 flex flex-col gap-2">
          {exhibit.quiz.choices.map((choice, i) => (
            <button key={choice.fr} type="button" onClick={() => answer(i)} disabled={solved} aria-pressed={chosen === i}
              className={`choice ${solved && i === exhibit.quiz.answer ? 'choice-right' : ''}`}>
              {pick(choice, language)}
            </button>
          ))}
        </div>
        <p role="status" className={`mt-2 min-h-5 text-sm ${solved ? 'text-primary' : 'text-warm'}`}>
          {solved ? t('exhibit.correct', { explanation: pick(exhibit.quiz.explanation, language) }) : wrong ? t('exhibit.wrong') : ''}
        </p>
      </section>

      <nav aria-label={t('museum.title')} className="grid grid-cols-2 gap-2">
        {prev ? <Link to={`/crossing/museum/${prev.id}`} className="btn justify-start text-left text-sm"><ArrowLeft aria-hidden="true" size={16} className="shrink-0" /> {t('exhibit.prev', { title: pick(prev.title, language) })}</Link> : <span />}
        {next && <Link to={`/crossing/museum/${next.id}`} className="btn btn-primary justify-end text-right text-sm">{t('exhibit.next', { title: pick(next.title, language) })} <ArrowRight aria-hidden="true" size={16} className="shrink-0" /></Link>}
      </nav>
    </article>
  )
}
