/** Each concern owns one key; nothing writes another concern's key (passenger/jury isolation). */
export const KEYS = {
  passenger: 'slm.passenger.v1',
  jury: 'slm.jury.v1',
  language: 'slm.language.v1',
  museum: 'slm.museum.v1',
} as const

export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** Returns null for missing, unparsable or wrongly-shaped data (storage is user-editable). */
export function readJson<T>(store: KeyValueStore, key: string, isValid: (value: unknown) => value is T): T | null {
  try {
    const raw = store.getItem(key)
    if (raw === null) return null
    const value: unknown = JSON.parse(raw)
    return isValid(value) ? value : null
  } catch {
    return null
  }
}

export function writeJson(store: KeyValueStore, key: string, value: unknown) {
  try {
    store.setItem(key, JSON.stringify(value))
  } catch {
    // Quota or private-mode failure: the in-memory snapshot still reflects the last successful write.
  }
}

export function memoryStore(): KeyValueStore {
  const map = new Map<string, string>()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  }
}

/** localStorage when usable, otherwise an in-memory store (session then lasts until reload). */
export function browserStore(): KeyValueStore {
  try {
    const probe = '__slm_probe__'
    localStorage.setItem(probe, '1')
    localStorage.removeItem(probe)
    return localStorage
  } catch {
    return memoryStore()
  }
}

export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
export const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
