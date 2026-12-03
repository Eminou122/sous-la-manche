import { useT } from '../app/engine'

export function MuseumPage() {
  const t = useT()
  return (
    <section>
      <h1 className="text-2xl font-bold">{t('museum.title')}</h1>
      <p className="mt-2">{t('museum.intro')}</p>
    </section>
  )
}
