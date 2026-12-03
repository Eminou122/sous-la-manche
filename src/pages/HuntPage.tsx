import { useEngine, useT } from '../app/engine'

export function HuntPage() {
  const t = useT()
  const { session } = useEngine()
  const available = Boolean(session?.events['family-break'])
  return (
    <section>
      <h1 className="text-2xl font-bold">{t('hunt.title')}</h1>
      <p className="mt-2" data-testid="hunt-state" data-available={available}>{t(available ? 'hunt.available' : 'hunt.locked')}</p>
    </section>
  )
}
