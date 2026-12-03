// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { routes } from '../../src/app/routes'

afterEach(cleanup)

describe('routes', () => {
  it.each([
    ['/', 'Sous la Manche'],
    ['/prepare', 'Préparer la traversée'],
    ['/crossing', 'Traversée'],
    ['/crossing/museum', 'Musée embarqué'],
    ['/crossing/museum/le-reve', 'Deux siècles de rêves'],
    ['/crossing/hunt', 'Chasse au trésor'],
    ['/arrival', 'Arrivée'],
    ['/jury', 'Démonstration jury'],
    ['/nope', 'Page introuvable'],
    ['/crossing/museum/nope', 'Salle introuvable'],
  ])('%s renders "%s"', async (path, heading) => {
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeTruthy()
  })

  it('keeps /jury out of passenger navigation', () => {
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/'] })} />)
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' })
    expect(nav.querySelector('a[href="/jury"]')).toBeNull()
  })
})
