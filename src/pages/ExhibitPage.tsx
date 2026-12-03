import { useParams } from 'react-router'

export function ExhibitPage() {
  const { exhibitId } = useParams()
  return (
    <section>
      <h1 className="text-2xl font-bold">Exposition : {exhibitId}</h1>
      <p className="mt-2">Page provisoire (Milestone 0).</p>
    </section>
  )
}
