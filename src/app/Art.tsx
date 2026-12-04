import { ART, type ArtName } from './artwork'

const HERO_TRAIN = 'rotate(7 140 121)'

/**
 * Where the shuttle sits in the hero cross-section for a crossing progress of 0..1:
 * a point on the tunnel curve M44 94 C 112 140, 246 140, 314 94, tilted along its slope.
 */
export function trainTransform(progress: number): string {
  // ponytail: progress maps linearly onto the curve parameter, not arc length; close enough for a 270 px curve.
  const s = 0.16 + 0.68 * Math.min(1, Math.max(0, progress))
  const u = 1 - s
  const x = u * u * u * 44 + 3 * u * u * s * 112 + 3 * u * s * s * 246 + s * s * s * 314
  const y = u * u * u * 94 + 3 * u * u * s * 140 + 3 * u * s * s * 140 + s * s * s * 94
  const dx = 3 * u * u * 68 + 6 * u * s * 134 + 3 * s * s * 68
  const dy = 3 * u * u * 46 - 3 * s * s * 46
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI
  // The train is drawn around (137, 120.5) in the artwork.
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) translate(-137 -120.5)`
}

/** Decorative illustration from the design canvas; colours follow the active theme. */
export function Art({ name, className = '', from = '', to = '', progress }: { name: ArtName; className?: string; from?: string; to?: string; progress?: number }) {
  const { viewBox, body } = ART[name]
  let html = body.replace('%FROM%', from).replace('%TO%', to)
  if (name === 'hero' && progress !== undefined) html = html.replace(HERO_TRAIN, trainTransform(progress))
  // ponytail: constant, generated markup (no user input), so innerHTML is safe here.
  return <svg aria-hidden="true" focusable="false" viewBox={viewBox} className={`block h-auto ${className}`}
    dangerouslySetInnerHTML={{ __html: html }} />
}
