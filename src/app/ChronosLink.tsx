import { ArrowUpRight } from 'lucide-react'
import { useT } from './engine'

/** Our national-subject project (Nuit de l'Info 2026). Plain external link: no shared code or service worker. */
export const CHRONOS_URL = 'https://chronos-eroom.web.app/'

export function ChronosLink() {
  const t = useT()
  return (
    <a href={CHRONOS_URL} className="flex min-h-11 items-center justify-center gap-1.5 text-sm text-sub underline-offset-4 hover:text-fg hover:underline">
      {t('chronos.back')} <ArrowUpRight aria-hidden="true" size={15} />
    </a>
  )
}
