import { EXHIBITS, findExhibit } from '../../content/exhibits'
import { CLUES } from '../../content/hunt'
import { isFiniteNumber, isRecord } from '../storage/storage'

/** Museum and hunt progress for one crossing (its own storage key, bound to the passenger session id). */
export type MuseumProgress = {
  sessionId: string | null
  visited: string[]
  /** Last choice per exhibit quiz; locked once correct. */
  quiz: Record<string, number>
  /** Clues are solved in order, so the count is the whole hunt state. */
  solved: number
}

export const emptyProgress = (sessionId: string | null): MuseumProgress => ({ sessionId, visited: [], quiz: {}, solved: 0 })

/** Visits made before departure carry into the crossing; a new crossing starts fresh. */
export function bindProgress(progress: MuseumProgress | null, sessionId: string | null): MuseumProgress {
  if (!progress) return emptyProgress(sessionId)
  if (progress.sessionId === sessionId) return progress
  return progress.sessionId === null ? { ...progress, sessionId } : emptyProgress(sessionId)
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
  return { ...progress, quiz: { ...progress.quiz, [exhibitId]: choice } }
}

export const quizScore = (progress: MuseumProgress) => EXHIBITS.filter((e) => isQuizCorrect(progress, e.id)).length

/** Only the current clue can be answered; returns whether the choice was right. */
export function solveClue(progress: MuseumProgress, index: number, choice: number): { progress: MuseumProgress; correct: boolean } {
  if (index !== progress.solved || index >= CLUES.length) return { progress, correct: false }
  const correct = CLUES[index].answer === choice
  return { progress: correct ? { ...progress, solved: progress.solved + 1 } : progress, correct }
}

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
    value.solved <= CLUES.length
  )
}
