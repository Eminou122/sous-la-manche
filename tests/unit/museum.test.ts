import { describe, expect, it } from 'vitest'
import { EXHIBITS } from '../../src/content/exhibits'
import { CLUES, TREASURE } from '../../src/content/hunt'
import { LANGS } from '../../src/lib/localization/language'
import { answerQuiz, bindProgress, emptyProgress, huntComplete, isMuseumProgress, quizScore, solveClue, visit } from '../../src/lib/museum/progress'
import { createEngine } from '../../src/lib/crossing/engine'
import { memoryStore } from '../../src/lib/storage/storage'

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
    for (const c of CLUES) {
      expect(c.choices[c.answer]).toBeDefined()
      expect(EXHIBITS.some((e) => e.id === c.exhibitId)).toBe(true)
    }
    for (const lang of LANGS) expect(CLUES.map((c) => c.letter[lang]).join('')).toBe(TREASURE[lang])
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
  })

  it('solves clues only in order and completes after 5', () => {
    let p = emptyProgress('s')
    expect(solveClue(p, 1, CLUES[1].answer).correct).toBe(false)
    expect(solveClue(p, 0, (CLUES[0].answer + 1) % 3)).toEqual({ progress: p, correct: false })
    for (let i = 0; i < 5; i++) p = solveClue(p, i, CLUES[i].answer).progress
    expect(huntComplete(p)).toBe(true)
  })

  it('carries pre-departure visits into the crossing, resets for a new one, rejects bad data', () => {
    const before = visit(emptyProgress(null), 'le-reve')
    expect(bindProgress(before, 'a').visited).toEqual(['le-reve'])
    expect(bindProgress({ ...before, sessionId: 'a' }, 'b').visited).toEqual([])
    expect(isMuseumProgress({ sessionId: 's', visited: [], quiz: {}, solved: 9 })).toBe(false)
  })
})

describe('hunt through the engine', () => {
  it('opens only with the family break of an active crossing', () => {
    const clock = { now: 1_800_000_000_000 }
    const engine = createEngine(memoryStore(), () => clock.now, () => 's')
    expect(engine.solveClue(0, CLUES[0].answer)).toBe(false)
    engine.startCrossing()
    expect(engine.solveClue(0, CLUES[0].answer)).toBe(false)
    engine.triggerEvent('family-break')
    expect(engine.getSnapshot().huntOpen).toBe(true)
    for (let i = 0; i < 5; i++) expect(engine.solveClue(i, CLUES[i].answer)).toBe(true)
    expect(huntComplete(engine.getSnapshot().progress)).toBe(true)
    engine.terminate()
    expect(engine.getSnapshot().progress.solved).toBe(5) // kept for the arrival souvenir
  })
})
