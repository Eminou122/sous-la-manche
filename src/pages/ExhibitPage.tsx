import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, Lightbulb } from 'lucide-react'
import { engine, useEngine, useT } from '../app/engine'
import { ExhibitArt } from '../app/ExhibitIcon'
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
        <h1 className="text-2xl font-bold">{t('exhibit.notFound')}</h1>
        <p className="mt-2">{t('exhibit.notFoundText')}</p>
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
    <article>
      <p><Link to="/crossing/museum" className="inline-flex items-center gap-1 text-sm underline"><ArrowLeft aria-hidden="true" size={14} /> {t('exhibit.back')}</Link></p>
      <header className="mt-4 grid items-center gap-6 md:grid-cols-[1fr_1.1fr]">
        <ExhibitArt name={exhibit.icon} className="aspect-[16/10] md:order-last" />
        <div>
          <p className="eyebrow">{t('exhibit.room', { n: index + 1, minutes: exhibit.minutes })}</p>
          <h1 className="mt-3 text-4xl font-bold sm:text-5xl">{pick(exhibit.title, language)}</h1>
          <p className="mt-3 text-xl text-sand/80">{pick(exhibit.tagline, language)}</p>
        </div>
      </header>

      {exhibit.sections.map((section) => (
        <section key={section.heading.fr} className="mx-auto mt-10 max-w-2xl">
          <h2 className="text-2xl font-semibold">{pick(section.heading, language)}</h2>
          <p className="mt-3 text-lg leading-relaxed text-sand/85">{pick(section.body, language)}</p>
        </section>
      ))}

      <aside className="glass mx-auto mt-10 flex max-w-2xl gap-3 border-gold/40 p-5">
        <Lightbulb aria-hidden="true" className="shrink-0 text-gold" />
        <div>
          <h2 className="font-semibold">{t('exhibit.fact')}</h2>
          <p>{pick(exhibit.fact, language)}</p>
        </div>
      </aside>

      <section className="glass mx-auto mt-8 max-w-2xl p-6" data-testid="quiz" data-solved={solved}>
        <h2 className="text-xl font-semibold">{t('exhibit.quiz')}</h2>
        <p className="mt-2">{pick(exhibit.quiz.question, language)}</p>
        <div className="mt-3 flex flex-col gap-2">
          {exhibit.quiz.choices.map((choice, i) => (
            <button key={choice.fr} type="button" onClick={() => answer(i)} disabled={solved} aria-pressed={chosen === i}
              className={`choice ${solved && i === exhibit.quiz.answer ? 'choice-right' : ''}`}>
              {pick(choice, language)}
            </button>
          ))}
        </div>
        <p role="status" className="mt-3 min-h-6">
          {solved ? t('exhibit.correct', { explanation: pick(exhibit.quiz.explanation, language) }) : wrong ? t('exhibit.wrong') : ''}
        </p>
      </section>

      <nav aria-label={t('museum.title')} className="mx-auto mt-10 flex max-w-2xl flex-wrap justify-between gap-3">
        {prev ? <Link to={`/crossing/museum/${prev.id}`} className="inline-flex items-center gap-1 underline"><ArrowLeft aria-hidden="true" size={16} /> {t('exhibit.prev', { title: pick(prev.title, language) })}</Link> : <span />}
        {next && <Link to={`/crossing/museum/${next.id}`} className="inline-flex items-center gap-1 underline">{t('exhibit.next', { title: pick(next.title, language) })} <ArrowRight aria-hidden="true" size={16} /></Link>}
      </nav>
    </article>
  )
}
