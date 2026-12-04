import { ART, type ArtName } from './artwork'

/** Decorative illustration from the design canvas; colours follow the active theme. */
export function Art({ name, className = '', from = '', to = '' }: { name: ArtName; className?: string; from?: string; to?: string }) {
  const { viewBox, body } = ART[name]
  // ponytail: constant, generated markup (no user input), so innerHTML is safe here.
  return <svg aria-hidden="true" focusable="false" viewBox={viewBox} className={`block h-auto ${className}`}
    dangerouslySetInnerHTML={{ __html: body.replace('%FROM%', from).replace('%TO%', to) }} />
}
