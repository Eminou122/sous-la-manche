import { Anchor, Drill, Layers, ScrollText, ShieldCheck, TrainFront } from 'lucide-react'
import type { ExhibitIcon as IconName } from '../content/exhibits'
import type { ArtName } from './artwork'

const ICONS = { history: ScrollText, drill: Drill, layers: Layers, train: TrainFront, waves: Anchor, shield: ShieldCheck } as const

/** The canvas illustration that best fits each room. */
export const EXHIBIT_ART: Record<IconName, ArtName> = { history: 'hero', drill: 'tunnel', layers: 'exhibit', train: 'hero', waves: 'remous', shield: 'tunnel' }

export function ExhibitIcon({ name, size = 18 }: { name: IconName; size?: number }) {
  const Icon = ICONS[name]
  return (
    <span aria-hidden="true" className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
      <Icon size={size} />
    </span>
  )
}
