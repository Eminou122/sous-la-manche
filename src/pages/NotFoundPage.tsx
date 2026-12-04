import { Link } from 'react-router'
import { useT } from '../app/engine'

export function NotFoundPage() {
  const t = useT()
  return (
    <section>
      <h1 className="text-[24px] font-semibold">{t('notFound.title')}</h1>
      <p className="mt-2"><Link to="/" className="text-primary underline">{t('notFound.back')}</Link></p>
    </section>
  )
}
