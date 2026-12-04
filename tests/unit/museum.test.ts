import { describe, expect, it } from 'vitest'
import { EXHIBITS } from '../../src/content/exhibits'
import { CLUES, TREASURE, checkAnswer, type Answer, type Challenge } from '../../src/content/hunt'
import { LANGS } from '../../src/lib/localization/language'
import { answerQuiz, bindProgress, emptyProgress, huntComplete, isMuseumProgress, quizScore, restartHunt, setTeam, solveClue, turnOf, visit } from '../../src/lib/museum/progress'
import { createEngine } from '../../src/lib/crossing/engine'
import { memoryStore } from '../../src/lib/storage/storage'

/** The right answer to each challenge. */
const SOLUTIONS: Answer[] = [true, [1, 3, 2, 0], 1, 1, 'CRAIE']
/** A wrong answer of the right shape. */
const WRONG: Answer[] = [false, [0, 1, 2, 3], 0, 0, 'CIRAE']

/** Every localized string in a content tree. */
function texts(value: unknown): Record<string, string>[] {
  if (Array.isArray(value)) return value.flatMap(texts)
  if (value && typeof value === 'object') {
    if ('fr' in value && 'en' in value) return [value as Record<string, string>]
    return Object.values(value).flatMap(texts)
  }
  return []
}

describe('content', () => {
  it('has exactly 6 exhibits with unique ids and 5 clues', () => {
    expect(EXHIBITS).toHaveLength(6)
    expect(new Set(EXHIBITS.map((e) => e.id)).size).toBe(6)
    expect(CLUES).toHaveLength(5)
  })

  it('is fully translated', () => {
    for (const text of texts([EXHIBITS, CLUES, TREASURE])) for (const lang of LANGS) expect(text[lang]?.trim()).toBeTruthy()
  })

  it('quiz and clue answers exist, clues point to real exhibits, letters spell the treasure', () => {
    for (const e of EXHIBITS) expect(e.quiz.choices[e.quiz.answer]).toBeDefined()
    for (const c of CLUES) expect(EXHIBITS.some((e) => e.id === c.exhibitId)).toBe(true)
    for (const lang of LANGS) expect(CLUES.map((c) => c.letter[lang]).join('')).toBe(TREASURE[lang])
    expect(CLUES.map((c) => c.kind)).toEqual(['truefalse', 'order', 'map', 'choice', 'letters'])
    const letters = CLUES[4] as Extract<Challenge, { kind: 'letters' }>
    for (const lang of LANGS) {
      expect([...letters.scramble[lang]].sort().join('')).toBe([...TREASURE[lang]].sort().join(''))
      expect(letters.scramble[lang]).not.toBe(TREASURE[lang])
    }
  })

  it('checks every kind of answer', () => {
    CLUES.forEach((c, i) => {
      expect(checkAnswer(c, SOLUTIONS[i])).toBe(true)
      expect(checkAnswer(c, WRONG[i])).toBe(false)
    })
    expect(checkAnswer(CLUES[4], 'CHALK')).toBe(true) // the language can switch mid-game
    expect(checkAnswer(CLUES[1], [1, 3, 2])).toBe(false)
    expect(checkAnswer(CLUES[0], 1)).toBe(false)
  })
})

describe('progress', () => {
  it('records visits once and ignores unknown rooms', () => {
    let p = visit(visit(emptyProgress('s'), 'le-reve'), 'le-reve')
    p = visit(p, 'nope')
    expect(p.visited).toEqual(['le-reve'])
  })

  it('locks a quiz once answered correctly', () => {
    const answer = EXHIBITS[0].quiz.answer
    let p = answerQuiz(emptyProgress('s'), 'le-reve', (answer + 1) % 3)
    expect(quizScore(p)).toBe(0)
    p = answerQuiz(p, 'le-reve', answer)
    p = answerQuiz(p, 'le-reve', (answer + 1) % 3)
    expect(quizScore(p)).toBe(1)
    expect(p.stars).toEqual([]) // right, but not the first time
    expect(answerQuiz(emptyProgress('s'), 'le-reve', answer).stars).toEqual(['le-reve'])
  })

  it('solves clues only in order and completes after 5', () => {
    let p = emptyProgress('s')
    expect(solveClue(p, 1, SOLUTIONS[1]).correct).toBe(false)
    expect(solveClue(p, 0, WRONG[0])).toEqual({ progress: p, correct: false })
    for (let i = 0; i < 5; i++) p = solveClue(p, i, SOLUTIONS[i]).progress
    expect(huntComplete(p)).toBe(true)
  })

  it('takes turns, scores 2 points (1 with a hint) and restarts with the same team', () => {
    let p = setTeam(emptyProgress('s'), ['Léa', ' ', 'Tom', 'Maman', 'Papa', 'Extra'])
    expect(p.team).toEqual(['Léa', 'Tom', 'Maman', 'Papa'])
    expect(turnOf(p)).toBe(0)
    p = solveClue(p, 0, SOLUTIONS[0]).progress
    expect(turnOf(p)).toBe(1)
    p = solveClue(p, 1, SOLUTIONS[1], true).progress
    expect(p.scores).toEqual([2, 1, 0, 0])
    p = restartHunt(p)
    expect(p).toMatchObject({ solved: 0, scores: [0, 0, 0, 0], team: ['Léa', 'Tom', 'Maman', 'Papa'] })
    expect(setTeam(p, ['', ' '])).toBe(p)
  })

  it('carries pre-departure visits into the crossing, resets for a new one, rejects bad data', () => {
    const before = visit(emptyProgress(null), 'le-reve')
    expect(bindProgress(before, 'a').visited).toEqual(['le-reve'])
    expect(bindProgress({ ...before, sessionId: 'a' }, 'b').visited).toEqual([])
    expect(isMuseumProgress({ sessionId: 's', visited: [], quiz: {}, solved: 9 })).toBe(false)
    // Progress saved before the games existed still loads, with empty stars and team.
    const old = { sessionId: 'a', visited: ['le-reve'], quiz: {}, solved: 2 }
    expect(isMuseumProgress(old)).toBe(true)
    expect(bindProgress(old as never, 'a')).toMatchObject({ solved: 2, stars: [], team: [], scores: [] })
    expect(isMuseumProgress({ ...old, team: [1] })).toBe(false)
  })
})

describe('hunt through the engine', () => {
  it('opens only with the family break of an active crossing', () => {
    const clock = { now: 1_800_000_000_000 }
    const engine = createEngine(memoryStore(), () => clock.now, () => 's')
    expect(engine.solveClue(0, SOLUTIONS[0])).toBe(false)
    engine.startCrossing()
    expect(engine.solveClue(0, SOLUTIONS[0])).toBe(false)
    engine.triggerEvent('family-break')
    expect(engine.getSnapshot().huntOpen).toBe(true)
    for (let i = 0; i < 5; i++) expect(engine.solveClue(i, SOLUTIONS[i])).toBe(true)
    expect(huntComplete(engine.getSnapshot().progress)).toBe(true)
    engine.terminate()
    expect(engine.getSnapshot().progress.solved).toBe(5) // kept for the arrival souvenir
  })
})
