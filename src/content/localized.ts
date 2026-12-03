import type { Lang } from '../lib/localization/language'

/** Content text in both interface languages. */
export type L = Record<Lang, string>
export const pick = (text: L, lang: Lang) => text[lang]
