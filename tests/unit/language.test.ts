import { describe, expect, it } from 'vitest'
import { createEngine } from '../../src/lib/crossing/engine'
import { resolveLanguage, preferenceStamp } from '../../src/lib/localization/language'
import { MESSAGES, translator } from '../../src/lib/localization/messages'
import { KEYS, memoryStore } from '../../src/lib/storage/storage'

const MIN = 60_000
const T0 = 1_800_000_000_000

function setup() {
  const store = memoryStore()
  const clock = { now: T0 }
  const make = () => createEngine(store, () => clock.now, () => 's')
  return { store, clock, engine: make(), make }
}

describe('language resolution', () => {
  it('defaults to French; the newer of event and manual preference wins', () => {
    expect(resolveLanguage(undefined, null)).toBe('fr')
    const events = { 'british-control': { at: 100, source: 'auto' as const } }
    expect(resolveLanguage(events, null)).toBe('en')
    expect(resolveLanguage(events, { lang: 'fr', at: 50 })).toBe('en')
    expect(resolveLanguage(events, { lang: 'fr', at: 150 })).toBe('fr')
    expect(resolveLanguage({ ...events, 'french-return': { at: 200, source: 'auto' } }, { lang: 'en', at: 150 })).toBe('fr')
  })

  it('stamps a manual choice newer than the latest event even after a clock step back', () => {
    expect(preferenceStamp({ 'british-control': { at: 500, source: 'auto' } }, null, 100)).toBe(501)
  })
})

describe('language switching through the engine', () => {
  it('switches immediately and persists the manual choice with a timestamp across reloads', () => {
    const app = setup()
    app.engine.setLanguage('en')
    expect(app.engine.getSnapshot().language).toBe('en')
    expect(JSON.parse(app.store.getItem(KEYS.language)!)).toEqual({ lang: 'en', at: T0 })
    expect(app.make().getSnapshot().language).toBe('en')
  })

  it('British control switches to English; undo (a manual preference) survives reload', () => {
    const app = setup()
    const seen: string[] = []
    app.engine.onEvent((e) => seen.push(`${e.id}:${e.previousLanguage}->${e.language}`))
    app.engine.startCrossing()
    expect(app.engine.getSnapshot().language).toBe('en')
    expect(seen).toEqual(['british-control:fr->en'])
    app.clock.now += 3000
    app.engine.setLanguage('fr') // undo
    expect(app.make().getSnapshot().language).toBe('fr')
    // A later language event still applies: French return keeps French, a new British control would switch again.
    app.clock.now += 27 * MIN
    const reloaded = app.make()
    reloaded.tick()
    expect(reloaded.getSnapshot().language).toBe('fr')
  })

  it('French return switches back to French and can be undone to English', () => {
    const app = setup()
    app.engine.startCrossing()
    app.engine.triggerEvent('french-return')
    expect(app.engine.getSnapshot().language).toBe('fr')
    app.engine.setLanguage('en')
    expect(app.make().getSnapshot().language).toBe('en')
  })
})

describe('messages', () => {
  it('every key is translated and placeholders match', () => {
    const fr = MESSAGES.fr
    for (const [key, value] of Object.entries(MESSAGES.en)) {
      expect(value, key).not.toBe('')
      expect(value.match(/\{\w+\}/g)?.sort(), key).toEqual(fr[key as keyof typeof fr].match(/\{\w+\}/g)?.sort())
    }
    expect(translator('en')('prepare.ready', { count: 3, version: 'v' })).toBe('Ready offline: 3 resources verified (version v).')
  })
})
