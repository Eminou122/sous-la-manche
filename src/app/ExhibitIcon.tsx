import { Anchor, Drill, Layers, ScrollText, ShieldCheck, TrainFront } from 'lucide-react'
import type { ExhibitIcon as IconName } from '../content/exhibits'
import { Portal } from './Portal'

const ICONS = { history: ScrollText, drill: Drill, layers: Layers, train: TrainFront, waves: Anchor, shield: ShieldCheck } as const

/** Each room has its own light. */
const GRADIENTS: Record<IconName, string> = {
  history: 'linear-gradient(135deg, #3b2a12, #8a5a1c 55%, #f5c97a)',
  drill: 'linear-gradient(135deg, #1c1430, #5b3b8c 55%, #c084fc)',
  layers: 'linear-gradient(135deg, #062a2e, #0e7c86 55%, #67e8f9)',
  train: 'linear-gradient(135deg, #2a0f14, #a3263a 55%, #fda4af)',
  waves: 'linear-gradient(135deg, #071a3a, #1d4ed8 55%, #93c5fd)',
  shield: 'linear-gradient(135deg, #0d2a17, #15803d 55%, #86efac)',
}

export function ExhibitIcon({ name, size = 28 }: { name: IconName; size?: number }) {
  const Icon = ICONS[name]
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center rounded-full p-2 text-white" style={{ background: GRADIENTS[name] }}>
      <Icon size={size} />
    </span>
  )
}

/** Decorative artwork for a room: its colour, the tunnel rings and its emblem. */
export function ExhibitArt({ name, className = '' }: { name: IconName; className?: string }) {
  const Icon = ICONS[name]
  return (
    <div aria-hidden="true" className={`overflow-hidden rounded-2xl ${className}`} style={{ background: GRADIENTS[name] }}>
      <Portal className="h-full" rings={4}>
        <Icon className="float text-white drop-shadow-[0_0_18px_rgba(255,255,255,0.55)]" size={64} strokeWidth={1.4} />
      </Portal>
    </div>
  )
}
