import { useState } from 'react'
import { Link } from 'react-router'
import { Lightbulb, Lock, Plus, Star, Trophy, X } from 'lucide-react'
import { engine, useEngine, useT } from '../app/engine'
import { Art } from '../app/Art'
import { buzz } from '../app/buzz'
import { CLUES, TREASURE, type Answer, type Challenge } from '../content/hunt'
import { findExhibit } from '../content/exhibits'
import { pick } from '../content/localized'
import { cluePoints, huntComplete, MAX_PLAYERS, turnOf } from '../lib/museum/progress'
import type { Translate } from '../lib/localization/messages'
import type { Lang } from '../lib/localization/language'

const playerStyle = (i: number) => ({ background: `var(--player-${(i % MAX_PLAYERS) + 1})`, color: 'var(--player-fg)' })

function Avatar({ name, index, size = 'size-10 text-[17px]' }: { name: string; index: number; size?: string }) {
  return <span aria-hidden="true" style={playerStyle(index)} className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${size}`}>{name.trim()[0]?.toUpperCase() ?? index + 1}</span>
}

export function HuntPage() {
  const t = useT()
  const { language, progress, active, completed, huntOpen } = useEngine()
  const state = !active && !completed ? 'no-crossing'
    : !huntOpen ? 'locked'
    : huntComplete(progress) ? 'done'
    : completed ? 'ended'
    : progress.team.length === 0 ? 'setup'
    : 'playing'

  return (
    <section data-testid="hunt" data-state={state} data-solved={progress.solved} className="flex flex-col gap-3">
      {state !== 'playing' && (
        <div>
          <p className="eyebrow">{t('event.family-break')}</p>
          <h1 className="mt-0.5 text-[28px] font-semibold leading-tight">{t('hunt.title')}</h1>
        </div>
      )}
      {state === 'no-crossing' && <p className="card p-3.5 text-sub">{t('hunt.noCrossing')}</p>}
      {state === 'locked' && (
        <div className="card overflow-hidden">
          <div className="flex justify-center bg-muted pt-3"><Art name="family" className="w-full max-w-[220px]" /></div>
          <p className="flex items-start gap-2.5 p-3.5 text-[15px]"><Lock aria-hidden="true" className="mt-0.5 shrink-0 text-sub" size={16} /> {t('hunt.locked')}</p>
        </div>
      )}
      {state === 'setup' && <TeamSetup t={t} />}
      {state === 'playing' && <Play t={t} language={language} />}
      {state === 'done' && <Treasure t={t} language={language} />}
      {state === 'ended' && <p className="card p-3.5">{t('hunt.ended', { n: progress.solved })}</p>}
    </section>
  )
}

function TeamSetup({ t }: { t: Translate }) {
  const [names, setNames] = useState(['', ''])
  const [together, setTogether] = useState(false)
  const start = () => engine.setTeam(together ? [t('hunt.team')] : names.map((n, i) => n.trim() || t('hunt.setup.player', { n: i + 1 })))
  const modes = [
    { value: false, title: t('hunt.mode.turns'), text: t('hunt.mode.turnsText') },
    { value: true, title: t('hunt.mode.together'), text: t('hunt.mode.togetherText') },
  ]
  return (
    <>
      <div className="rise">
        <h2 className="text-[22px] font-semibold leading-tight">{t('hunt.setup.title')}</h2>
        <p className="mt-1 text-[15px] text-sub">{t('hunt.setup.text')}</p>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold text-sub">{t('hunt.setup.how')}</legend>
        <div className="grid grid-cols-2 gap-2">
          {modes.map((m) => (
            <button key={m.title} type="button" aria-pressed={together === m.value} onClick={() => setTogether(m.value)}
              className={`flex min-h-[76px] flex-col items-start gap-0.5 rounded-[14px] p-3 text-left transition ${together === m.value ? 'border-2 border-primary bg-primary-soft' : 'border border-line bg-card hover:border-primary'}`}>
              <span className="text-[15px] font-semibold">{m.title}</span>
              <span className="text-xs leading-snug text-sub">{m.text}</span>
            </button>
          ))}
        </div>
      </fieldset>
      {!together && (
        <div className="card flex flex-col gap-2 p-3">
          {names.map((name, i) => (
            <div key={i} className="rise flex items-center gap-2.5">
              <Avatar name={name || String(i + 1)} index={i} />
              <label className="flex min-w-0 flex-1 flex-col">
                <span className="text-[11px] font-medium text-sub">{t('hunt.setup.player', { n: i + 1 })}</span>
                <input value={name} maxLength={14} placeholder={t('hunt.setup.placeholder')} autoComplete="off"
                  onChange={(e) => setNames(names.map((n, j) => (j === i ? e.target.value : n)))}
                  className="h-8 border-b border-line bg-transparent text-[17px] font-medium outline-offset-2 placeholder:text-sub" />
              </label>
              <button type="button" disabled={names.length <= 2} aria-label={t('hunt.setup.remove', { n: i + 1 })}
                onClick={() => setNames(names.filter((_, j) => j !== i))}
                className="flex size-11 shrink-0 items-center justify-center rounded-[10px] text-sub hover:bg-muted disabled:opacity-30">
                <X aria-hidden="true" size={16} />
              </button>
            </div>
          ))}
          {names.length < MAX_PLAYERS && (
            <button type="button" onClick={() => setNames([...names, ''])}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-line font-semibold text-primary hover:bg-primary-soft">
              <Plus aria-hidden="true" size={16} /> {t('hunt.setup.add')}
            </button>
          )}
        </div>
      )}
      <ol className="grid grid-cols-5 gap-1.5" aria-label={t('hunt.intro')}>
        {CLUES.map((c, i) => (
          <li key={i} className="flex flex-col items-center gap-1 rounded-xl bg-muted px-0.5 py-2 text-center">
            <span className="font-mono text-xs font-semibold text-primary">{i + 1}</span>
            <span className="text-[11px] leading-tight text-sub">{t(`hunt.kind.${c.kind}`)}</span>
          </li>
        ))}
      </ol>
      <button type="button" onClick={start} className="btn btn-primary h-12 text-base">{t('hunt.setup.start')}</button>
    </>
  )
}

/** Shown between a win and the next challenge, so the family sees the letter and passes the phone. */
type Win = { index: number; points: number; turn: number }

function Play({ t, language }: { t: Translate; language: Lang }) {
  const { progress } = useEngine()
  const [win, setWin] = useState<Win | null>(null)
  const [hinted, setHinted] = useState(false)
  const index = win ? win.index : progress.solved
  const challenge = CLUES[index]
  const turn = turnOf(progress, index)
  const together = progress.team.length <= 1
  const name = progress.team[turn] ?? t('hunt.team')

  const submit = (answer: Answer): boolean => {
    const correct = engine.solveClue(index, answer, hinted)
    buzz(correct ? 40 : [30, 60, 30])
    if (correct) setWin({ index, points: cluePoints(hinted), turn })
    return correct
  }
  const next = () => {
    setWin(null)
    setHinted(false)
  }
  const room = pick(findExhibit(challenge.exhibitId)!.title, language)
  const nextName = progress.team[turnOf(progress, index + 1)]

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Avatar name={name} index={turn} />
          <p className="flex flex-col leading-tight">
            <span className="text-xs text-sub">{together ? t('hunt.title') : t('hunt.turn')}</span>
            <span className="text-[17px] font-semibold">{name}</span>
          </p>
        </div>
        <ul aria-label={t('hunt.scores')} className="flex flex-wrap justify-end gap-1.5">
          {progress.team.map((player, i) => (
            <li key={i} className={`flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold ${i === turn ? 'bg-primary-soft' : 'bg-muted text-sub'}`}>
              <span aria-hidden="true" className="size-2 rounded-full" style={playerStyle(i)} />{player} {progress.scores[i] ?? 0}
            </li>
          ))}
        </ul>
      </div>

      <HuntMap t={t} found={progress.solved} />

      <section data-testid="clue" data-index={index} data-kind={challenge.kind} aria-labelledby="clue-title" className="card flex flex-col gap-3 p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-primary">{t('hunt.step', { n: index + 1, kind: t(`hunt.kind.${challenge.kind}`) })}</span>
          <span className="text-xs text-sub">{t('hunt.points')}</span>
        </div>
        <h1 id="clue-title" className="text-[19px] font-semibold leading-snug tracking-tight">{pick(challenge.prompt, language)}</h1>
        <ChallengeInput key={index} challenge={challenge} t={t} language={language} solved={win !== null} submit={submit} />
        {hinted && !win && (
          <Link to={`/crossing/museum/${challenge.exhibitId}`} className="flex items-center gap-2 rounded-xl bg-warm-soft p-3 text-sm">
            <Lightbulb aria-hidden="true" size={16} className="shrink-0 text-warm" /> {t('hunt.hintText', { room })}
          </Link>
        )}
      </section>

      <div role="status" aria-live="polite">
        {win && (
          <div className="rise flex items-center gap-3 rounded-2xl border border-ok bg-ok-soft p-3">
            <span aria-hidden="true" className="pop flex size-12 shrink-0 items-center justify-center rounded-xl bg-ok font-mono text-2xl font-semibold text-card">{pick(challenge.letter, language)}</span>
            <span className="flex flex-col gap-0.5">
              <span className="font-semibold">{together
                ? t('hunt.correctTeam', { points: win.points, letter: pick(challenge.letter, language) })
                : t('hunt.correct', { name: progress.team[win.turn], points: win.points, letter: pick(challenge.letter, language) })}</span>
              <span className="text-sm text-sub">{pick(challenge.fact, language)}</span>
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button type="button" onClick={() => setHinted(true)} disabled={hinted || win !== null} aria-expanded={hinted}
          className="h-12 rounded-xl border border-dashed border-line text-sm font-medium text-sub hover:bg-muted disabled:opacity-50">{t('hunt.hint')}</button>
        {win && (
          <button type="button" onClick={next} className="btn btn-primary col-span-2 h-12">
            {together || !nextName ? t('hunt.next') : t('hunt.passTo', { name: nextName })}
          </button>
        )}
      </div>
    </>
  )
}

/** The tunnel as a track with five stations; found letters light up and the shuttle moves on. */
function HuntMap({ t, found }: { t: Translate; found: number }) {
  const { language } = useEngine()
  const bez = (s: number) => {
    const u = 1 - s
    return { x: u * u * u * 18 + 3 * u * u * s * 100 + 3 * u * s * s * 258 + s * s * s * 340, y: u * u * u * 22 + 3 * u * u * s * 92 + 3 * u * s * s * 92 + s * s * s * 22 }
  }
  const S = [0.12, 0.31, 0.5, 0.69, 0.88]
  const end = S[Math.max(0, Math.min(found, 5) - 1)]
  const trail = found ? Array.from({ length: 25 }, (_, k) => bez(0.02 + ((end - 0.02) * k) / 24)).map((p, k) => `${k ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') : ''
  const train = bez(found >= 5 ? S[4] : S[found] - 0.06)
  return (
    <div className="card px-1 pt-1.5 pb-0.5">
      <svg viewBox="0 0 358 84" role="img" aria-label={t('hunt.map', { n: found })} className="block h-auto w-full">
        <path d="M18 22 C 100 92, 258 92, 340 22" fill="none" style={{ stroke: 'var(--il-tunnel)' }} strokeWidth="12" strokeLinecap="round" />
        <path d="M18 22 C 100 92, 258 92, 340 22" fill="none" style={{ stroke: 'var(--il-ring)' }} strokeWidth="12" strokeDasharray="1.5 7" />
        {trail && <path d={trail} fill="none" className="stroke-primary" strokeWidth="4" strokeLinecap="round" />}
        {S.map((s, i) => {
          const p = bez(s)
          const done = i < found
          const current = i === found
          return (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="12" strokeWidth="2.5" className={done ? 'fill-primary stroke-primary' : current ? 'fill-card stroke-primary' : 'fill-muted stroke-line'} />
              <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="12" fontWeight="600" className={`font-mono ${done ? 'fill-primary-fg' : current ? 'fill-primary' : 'fill-sub'}`}>
                {done ? pick(CLUES[i].letter, language) : i + 1}
              </text>
            </g>
          )
        })}
        <g transform={`translate(${(train.x - 13).toFixed(1)} ${(train.y - 26).toFixed(1)})`} style={{ transition: 'transform 0.6s ease' }}>
          <rect width="26" height="11" rx="3" style={{ fill: 'var(--il-train)', stroke: 'var(--il-tunnel)' }} />
          {[3, 9, 15].map((x) => <rect key={x} x={x} y="2.5" width="3" height="3" rx="0.8" style={{ fill: 'var(--il-window)' }} />)}
          <rect y="7" width="26" height="1.6" style={{ fill: 'var(--il-train-stripe)' }} />
        </g>
        <text x="18" y="12" fontSize="10" className="fill-sub">Folkestone</text>
        <text x="340" y="12" fontSize="10" textAnchor="end" className="fill-sub">Coquelles</text>
      </svg>
    </div>
  )
}

const optionLook = (state: 'idle' | 'right' | 'wrong' | 'dim', shake = false) =>
  state === 'right' ? 'border-2 border-ok bg-ok-soft'
  : state === 'wrong' ? `border-2 border-bad bg-bad-soft ${shake ? 'shake' : ''}`
  : state === 'dim' ? 'border border-line bg-card opacity-50'
  : 'border border-line bg-card hover:border-primary hover:bg-primary-soft'

function ChallengeInput({ challenge, t, language, solved, submit }: { challenge: Challenge; t: Translate; language: Lang; solved: boolean; submit: (a: Answer) => boolean }) {
  const [picks, setPicks] = useState<number[]>([])
  const [wrong, setWrong] = useState<number[]>([])
  const [failed, setFailed] = useState(false)
  const single = (i: number, value: Answer) => {
    if (submit(value)) setPicks([i])
    else setWrong([...wrong, i])
  }
  const stateOf = (i: number): 'idle' | 'right' | 'wrong' | 'dim' => (solved ? (picks[0] === i ? 'right' : 'dim') : wrong.includes(i) ? 'wrong' : 'idle')
  const retry = (
    <div className="rise flex items-center justify-between gap-2 rounded-xl bg-bad-soft p-2.5 pl-3">
      <span className="text-sm font-medium">{t('hunt.wrong')}</span>
      <button type="button" onClick={() => { setPicks([]); setFailed(false) }} className="btn h-9 min-h-9 px-3 text-sm">{t('hunt.retry')}</button>
    </div>
  )
  const wrongNote = wrong.length > 0 && !solved && <p className="rise rounded-xl bg-bad-soft p-2.5 text-sm font-medium">{t('hunt.wrong')}</p>

  switch (challenge.kind) {
    case 'truefalse':
      return (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            {[true, false].map((value, i) => (
              <button key={i} type="button" disabled={solved || wrong.includes(i)} onClick={() => single(i, value)}
                className={`h-16 rounded-xl text-lg font-semibold transition ${optionLook(stateOf(i), wrong.at(-1) === i)}`}>{t(value ? 'hunt.true' : 'hunt.false')}</button>
            ))}
          </div>
          {wrongNote}
        </>
      )
    case 'choice':
      return (
        <>
          <div className="flex flex-col gap-2">
            {challenge.choices.map((choice, i) => (
              <button key={i} type="button" disabled={solved || wrong.includes(i)} onClick={() => single(i, i)}
                className={`min-h-[50px] rounded-xl px-3.5 text-left text-base font-medium transition ${optionLook(stateOf(i), wrong.at(-1) === i)}`}>{pick(choice, language)}</button>
            ))}
          </div>
          {wrongNote}
        </>
      )
    case 'map': {
      const spots = [{ x: 40, y: 82 }, { x: 165, y: 112 }, { x: 290, y: 82 }]
      return (
        <>
          <div className="relative mx-auto aspect-[330/130] w-full max-w-[330px] overflow-hidden rounded-xl">
            <svg viewBox="0 0 330 130" aria-hidden="true" className="absolute inset-0 h-full w-full">
              <rect width="330" height="44" style={{ fill: 'var(--il-sky-bot)' }} />
              <rect y="40" width="330" height="30" style={{ fill: 'var(--il-sea)' }} />
              <path d="M0 22 L40 20 L58 30 L62 70 L0 70 Z" style={{ fill: 'var(--il-cliff)' }} />
              <path d="M330 34 L292 36 L276 44 L272 70 L330 70 Z" style={{ fill: 'var(--il-land)' }} />
              <rect y="70" width="330" height="60" style={{ fill: 'var(--il-chalk1)' }} />
              <path d="M28 78 C 104 124, 226 124, 302 78" fill="none" style={{ stroke: 'var(--il-tunnel)' }} strokeWidth="12" strokeLinecap="round" />
              <text x="8" y="14" fontSize="10" className="fill-sub">{t('hunt.england')}</text>
              <text x="322" y="28" fontSize="10" textAnchor="end" className="fill-sub">{t('hunt.france')}</text>
              <text x="165" y="58" fontSize="10" textAnchor="middle" style={{ fill: 'var(--il-foam)' }}>{t('hunt.channel')}</text>
            </svg>
            {spots.map((s, i) => {
              const st = stateOf(i)
              return (
                <button key={i} type="button" aria-label={t(`hunt.spot${i}` as 'hunt.spot0')} disabled={solved || wrong.includes(i)} onClick={() => single(i, i)}
                  style={{ left: `${((s.x - 22) / 330) * 100}%`, top: `${((s.y - 22) / 130) * 100}%` }}
                  className={`absolute flex size-11 items-center justify-center rounded-full border-[3px] border-card font-bold shadow-md transition ${st === 'right' ? 'bg-ok text-card' : st === 'wrong' ? 'bg-bad text-card shake' : `bg-primary text-primary-fg ${st === 'idle' ? 'pulse' : 'opacity-45'}`}`}>
                  {'ABC'[i]}
                </button>
              )
            })}
          </div>
          {wrongNote}
        </>
      )
    }
    case 'order': {
      const tap = (i: number) => {
        const next = [...picks, i]
        setPicks(next)
        if (next.length === challenge.items.length && !submit(next)) setFailed(true)
      }
      return (
        <>
          <div className="flex flex-col gap-2">
            {challenge.items.map((item, i) => {
              const rank = picks.indexOf(i)
              const placed = rank >= 0
              const label = pick(item.label, language)
              return (
                <button key={i} type="button" disabled={placed || solved || failed} onClick={() => tap(i)}
                  aria-label={placed ? t('hunt.orderPlaced', { label, n: rank + 1 }) : label}
                  className={`flex min-h-[50px] items-center gap-2.5 rounded-xl px-3 py-1.5 text-left text-[15px] font-medium transition ${solved ? optionLook('right') : failed ? optionLook('wrong', true) : placed ? 'border border-primary bg-primary-soft' : optionLook('idle')}`}>
                  <span aria-hidden="true" className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${placed ? 'bg-primary text-primary-fg' : 'border-[1.5px] border-dashed border-line'}`}>{placed ? rank + 1 : ''}</span>
                  <span className="flex-1">{label}</span>
                  {solved && <span className="font-mono text-[13px] font-semibold text-sub">{item.year}</span>}
                </button>
              )
            })}
          </div>
          {failed ? retry : !solved && <p className="text-[13px] text-sub">{t('hunt.orderHelp')}</p>}
        </>
      )
    }
    case 'letters': {
      const tiles = [...pick(challenge.scramble, language)]
      const word = picks.map((i) => tiles[i]).join('')
      const tap = (i: number) => {
        const next = [...picks, i]
        setPicks(next)
        if (next.length === tiles.length && !submit(next.map((k) => tiles[k]).join(''))) setFailed(true)
      }
      return (
        <>
          <div role="img" aria-label={t('hunt.lettersLabel', { letters: word.split('').join(' ') || '…' })} className="grid grid-cols-5 gap-2">
            {tiles.map((_, i) => {
              const letter = word[i]
              return (
                <span key={i} aria-hidden="true"
                  className={`flex h-[54px] items-center justify-center rounded-xl font-mono text-2xl font-semibold ${solved ? 'pop bg-ok text-card' : failed ? 'border-2 border-bad bg-bad-soft' : letter ? 'bg-primary text-primary-fg' : i === picks.length ? 'border-2 border-primary' : 'border-[1.5px] border-dashed border-line'}`}>
                  {letter ?? ''}
                </span>
              )
            })}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {tiles.map((letter, i) => (
              <button key={i} type="button" aria-label={t('hunt.letter', { letter })} disabled={picks.includes(i) || solved || failed} onClick={() => tap(i)}
                className="h-[52px] rounded-xl border border-line bg-card font-mono text-[22px] font-semibold shadow-[0_2px_0_var(--border)] disabled:opacity-35 disabled:shadow-none">{letter}</button>
            ))}
          </div>
          {failed && retry}
        </>
      )
    }
  }
}

function Treasure({ t, language }: { t: Translate; language: Lang }) {
  const { progress } = useEngine()
  const word = pick(TREASURE, language)
  const ranking = progress.team.map((name, i) => ({ name, i, score: progress.scores[i] ?? 0 })).sort((a, b) => b.score - a.score)
  const top = Math.max(1, ranking[0]?.score ?? 1)
  const total = progress.scores.reduce((a, b) => a + b, 0)
  return (
    <>
      <div data-testid="treasure" className="card rise flex flex-col items-center gap-2.5 p-4 text-center">
        <span aria-hidden="true" className="pop flex size-[72px] items-center justify-center rounded-[22px] bg-warm-soft text-warm"><Trophy size={38} /></span>
        <h2 className="text-[26px] font-semibold tracking-tight">{t('hunt.done')}</h2>
        <p className="sr-only">{t('hunt.doneWord', { word })}</p>
        <div aria-hidden="true" className="grid w-full grid-cols-5 gap-2">
          {[...word].map((letter, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.1}s` }} className="pop flex h-[54px] items-center justify-center rounded-xl bg-primary font-mono text-[26px] font-semibold text-primary-fg">{letter}</span>
          ))}
        </div>
        <p className="text-[15px] text-sub">{pick(CLUES[CLUES.length - 1].fact, language)}</p>
      </div>
      {progress.team.length > 0 && (
        <section aria-labelledby="team-score" className="card flex flex-col gap-2.5 p-3.5">
          <div className="flex items-center justify-between">
            <h2 id="team-score" className="text-base font-semibold">{t('hunt.teamScore')}</h2>
            <span className="text-[13px] text-sub">{t('hunt.total', { n: total })}</span>
          </div>
          <ol className="flex flex-col gap-2.5">
            {ranking.map((p, rank) => (
              <li key={p.i} className="flex items-center gap-2.5">
                <Avatar name={p.name} index={p.i} size="size-9 text-[15px]" />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex justify-between text-[15px]">
                    <span className="font-semibold">{p.name}{rank === 0 && ranking.length > 1 && <span className="font-medium text-warm"> · {t('hunt.chief')}</span>}</span>
                    <span className="font-mono font-semibold">{t('hunt.pts', { n: p.score })}</span>
                  </span>
                  <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full" style={{ width: `${(p.score / top) * 100}%`, background: `var(--player-${(p.i % MAX_PLAYERS) + 1})` }} /></span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
      {progress.stars.length < 6 && (
        <Link to="/crossing/museum" className="flex items-center gap-3 rounded-2xl bg-warm-soft p-3.5 text-sm">
          <span aria-hidden="true" className="flex gap-0.5 text-warm">
            {Array.from({ length: 6 }, (_, i) => <Star key={i} size={15} className={i < progress.stars.length ? 'fill-current' : 'opacity-35'} />)}
          </span>
          <span className="flex-1">{t('hunt.starsNudge', { n: progress.stars.length })}</span>
        </Link>
      )}
      <button type="button" onClick={engine.restartHunt} className="btn">{t('hunt.again')}</button>
    </>
  )
}
