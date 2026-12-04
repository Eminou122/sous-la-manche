import { useMemo, useSyncExternalStore } from 'react'
import { createEngine } from '../lib/crossing/engine'
import { browserStore } from '../lib/storage/storage'
import { translator, type Translate } from '../lib/localization/messages'

/** One engine per page, backed by localStorage. */
export const engine = createEngine(browserStore())

export const useEngine = () => useSyncExternalStore(engine.subscribe, engine.getSnapshot)

export function useT(): Translate {
  const { language } = useEngine()
  return useMemo(() => translator(language), [language])
}
