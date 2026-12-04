import { EXHIBITS, findExhibit } from '../../content/exhibits'
import { CLUES, checkAnswer, type Answer } from '../../content/hunt'
import { isFiniteNumber, isRecord } from '../storage/storage'

/** Museum and hunt progress for one crossing (its own storage key, bound to the passenger session id). */
export type MuseumProgress = {
  sessionId: string | null
  visited: string[]
  /** Last choice per exhibit quiz; locked once correct. */
  quiz: Record<string, number>
  /** Exhibits whose quiz was answered right on the first try. */
  stars: string[]
  /** Clues are solved in order, so the count is the whole hunt state. */
  solved: number
  /** Hunt players, in turn order; one name when the family plays together; empty until set up. */
  team: string[]
  /** Points per player, same order as team. */
  scores: number[]
}

export const emptyProgress = (sessionId: string | null): MuseumProgress => ({ sessionId, visited: [], quiz: {}, stars: [], solved: 0, team: [], scores: [] })

/** Progress saved before the games existed has no stars, team or scores. */
const withDefaults = (progress: MuseumProgress): MuseumProgress => ({ ...emptyProgress(progress.sessionId), ...progress })

/** Visits made before departure carry into the crossing; a new crossing starts fresh. */
export function bindProgress(progress: MuseumProgress | null, sessionId: string | null): MuseumProgress {
  if (!progress) return emptyProgress(sessionId)
  if (progress.sessionId === sessionId) return withDefaults(progress)
  return progress.sessionId === null ? withDefaults({ ...progress, sessionId }) : emptyProgress(sessionId)
}

export function visit(progress: MuseumProgress, exhibitId: string): MuseumProgress {
  if (!findExhibit(exhibitId) || progress.visited.includes(exhibitId)) return progress
  return { ...progress, visited: [...progress.visited, exhibitId] }
}

export const isQuizCorrect = (progress: MuseumProgress, exhibitId: string) => {
  const exhibit = findExhibit(exhibitId)
  return exhibit !== undefined && progress.quiz[exhibitId] === exhibit.quiz.answer
}

export function answerQuiz(progress: MuseumProgress, exhibitId: string, choice: number): MuseumProgress {
  const exhibit = findExhibit(exhibitId)
  if (!exhibit || isQuizCorrect(progress, exhibitId) || !Number.isInteger(choice) || choice < 0 || choice >= exhibit.quiz.choices.length) return progress
  // A star only for a right answer with no earlier wrong one.
  const star = choice === exhibit.quiz.answer && progress.quiz[exhibitId] === undefined
  return { ...progress, quiz: { ...progress.quiz, [exhibitId]: choice }, stars: star ? [...progress.stars, exhibitId] : progress.stars }
}

export const quizScore = (progress: MuseumProgress) => EXHIBITS.filter((e) => isQuizCorrect(progress, e.id)).length

export const MAX_PLAYERS = 4

/** Players in turn order (blank names dropped); one entry means the family plays together. */
export function setTeam(progress: MuseumProgress, names: string[]): MuseumProgress {
  const team = names.map((n) => n.trim().slice(0, 14)).filter(Boolean).slice(0, MAX_PLAYERS)
  if (team.length === 0) return progress
  return { ...progress, team, scores: team.map(() => 0), solved: 0 }
}

/** Whose turn it is for a clue (always 0 when playing together). */
export const turnOf = (progress: MuseumProgress, index = progress.solved) => (progress.team.length ? index % progress.team.length : 0)

/** Points for a solved clue: 2, or 1 when the hint was used. */
export const cluePoints = (hinted: boolean) => (hinted ? 1 : 2)

/** Only the current clue can be answered; returns whether the answer was right. */
export function solveClue(progress: MuseumProgress, index: number, answer: Answer, hinted = false): { progress: MuseumProgress; correct: boolean } {
  if (index !== progress.solved || index >= CLUES.length) return { progress, correct: false }
  const correct = checkAnswer(CLUES[index], answer)
  if (!correct) return { progress, correct }
  const turn = turnOf(progress, index)
  const scores = progress.scores.length ? progress.scores.map((s, i) => (i === turn ? s + cluePoints(hinted) : s)) : [cluePoints(hinted)]
  return { progress: { ...progress, solved: progress.solved + 1, scores }, correct }
}

/** Play the hunt again with the same team. */
export const restartHunt = (progress: MuseumProgress): MuseumProgress => ({ ...progress, solved: 0, scores: progress.team.map(() => 0) })

export const huntComplete = (progress: MuseumProgress) => progress.solved >= CLUES.length

export function isMuseumProgress(value: unknown): value is MuseumProgress {
  return (
    isRecord(value) &&
    (value.sessionId === null || typeof value.sessionId === 'string') &&
    Array.isArray(value.visited) &&
    value.visited.every((v) => typeof v === 'string') &&
    isRecord(value.quiz) &&
    Object.values(value.quiz).every(isFiniteNumber) &&
    isFiniteNumber(value.solved) &&
    value.solved >= 0 &&
    value.solved <= CLUES.length &&
    optionalList(value.stars, (v) => typeof v === 'string') &&
    optionalList(value.team, (v) => typeof v === 'string') &&
    optionalList(value.scores, isFiniteNumber)
  )
}

const optionalList = (value: unknown, item: (v: unknown) => boolean) => value === undefined || (Array.isArray(value) && value.length <= 6 && value.every(item))
