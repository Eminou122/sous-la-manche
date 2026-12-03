import { useParams } from 'react-router'
import { useT } from '../app/engine'

export function ExhibitPage() {
  const { exhibitId } = useParams()
  const t = useT()
  return (
    <section>
      <h1 className="text-2xl font-bold">{t('exhibit.title', { id: exhibitId ?? '' })}</h1>
      <p className="mt-2">{t('exhibit.intro')}</p>
    </section>
  )
}
