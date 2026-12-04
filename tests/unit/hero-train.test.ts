import { describe, expect, it } from 'vitest'
import { trainTransform } from '../../src/app/Art'
import { ART } from '../../src/app/artwork'
import { journeyProgress } from '../../src/lib/events/events'

const at = (p: number) => trainTransform(p).match(/translate\(([\d.]+) ([\d.]+)\) rotate\((-?[\d.]+)\)/)!.slice(1).map(Number)

describe('hero train', () => {
  it('moves from the English side to the French side and tilts with the tunnel', () => {
    const [x0, , a0] = at(0)
    const [xm, , am] = at(0.5)
    const [x1, , a1] = at(1)
    expect(x0).toBeLessThan(xm)
    expect(xm).toBeLessThan(x1)
    expect(a0).toBeGreaterThan(0) // going down under the sea
    expect(Math.abs(am)).toBeLessThan(0.5) // level at the deepest point
    expect(a1).toBeLessThan(0) // climbing back up
  })
  it('clamps out-of-range progress', () => {
    expect(trainTransform(-1)).toBe(trainTransform(0))
    expect(trainTransform(2)).toBe(trainTransform(1))
  })
  it('still finds the train in the generated artwork', () => {
    expect(ART.hero.body).toContain('rotate(7 140 121)')
  })
})

describe('journeyProgress', () => {
  const rec = { at: 0, source: 'manual' as const }
  it('follows the clock while no event is ahead of it', () => {
    expect(journeyProgress({ 'british-control': rec }, 3.5 * 60_000)).toBeCloseTo(0.1)
  })
  it('jumps to the latest event the jury triggered early', () => {
    expect(journeyProgress({ 'british-control': rec, 'family-break': rec }, 24_000)).toBeCloseTo(17 / 35)
  })
  it('never goes past the end', () => {
    expect(journeyProgress({ arrival: rec }, 40 * 60_000)).toBe(1)
  })
})
