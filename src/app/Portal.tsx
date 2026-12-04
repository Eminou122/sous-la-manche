import type { ReactNode } from 'react'

/** Concentric rings rushing towards the viewer: the tunnel, as a motif. Static under reduced motion. */
export function Portal({ className = '', rings = 6, children }: { className?: string; rings?: number; children?: ReactNode }) {
  return (
    <div className={`portal ${className}`}>
      {Array.from({ length: rings }, (_, i) => (
        <span key={i} aria-hidden="true" className="portal-ring" style={{ animationDelay: `-${(i * 6) / rings}s` }} />
      ))}
      <div className="relative z-10 flex h-full items-center justify-center">{children}</div>
    </div>
  )
}
