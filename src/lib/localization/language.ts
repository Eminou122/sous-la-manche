import { isFiniteNumber, isRecord } from '../storage/storage'
import type { EventId, EventLog } from '../events/events'

export type Lang = 'fr' | 'en'
export const LANGS: readonly Lang[] = ['fr', 'en']
export const DEFAULT_LANG: Lang = 'fr'

/** A visitor's explicit choice (switcher or undo), stamped so it can be compared with events. */
export type LanguagePreference = { lang: Lang; at: number }

export const LANGUAGE_EVENTS: Partial<Record<EventId, Lang>> = { 'british-control': 'en', 'french-return': 'fr' }

export function latestLanguageEvent(events: EventLog | undefined): LanguagePreference | null {
  let latest: LanguagePreference | null = null
  for (const [id, lang] of Object.entries(LANGUAGE_EVENTS) as [EventId, Lang][]) {
    const record = events?.[id]
    if (record && !record.superseded && (!latest || record.at > latest.at)) latest = { lang, at: record.at }
  }
  return latest
}

/** The newer of the latest language event and the manual preference wins. */
export function resolveLanguage(events: EventLog | undefined, preference: LanguagePreference | null): Lang {
  const event = latestLanguageEvent(events)
  if (event && (!preference || event.at > preference.at)) return event.lang
  return preference?.lang ?? DEFAULT_LANG
}

/** Stamp for a new manual choice: always newer than what it overrides, even if the clock stepped back. */
export function preferenceStamp(events: EventLog | undefined, preference: LanguagePreference | null, now: number): number {
  return Math.max(now, (latestLanguageEvent(events)?.at ?? -Infinity) + 1, (preference?.at ?? -Infinity) + 1)
}

export function isLanguagePreference(value: unknown): value is LanguagePreference {
  return isRecord(value) && (value.lang === 'fr' || value.lang === 'en') && isFiniteNumber(value.at)
}
