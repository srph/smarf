import { describe, expect, it, vi } from 'vitest'
import { waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { API, server } from './support/handlers'
import { db, seedBoard } from './support/db'
import { currentPath, renderApp, screen } from './support/render'

// The board names in the list, top to bottom.
const boardNames = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)

// A board's row (or the card): its link and its star button.
const row = (name: string) => screen.getByRole('heading', { level: 3, name }).closest('a')!.parentElement!

// The card on top, for the first favorite; null when nothing is starred.
const featuredName = () =>
  screen.queryByRole('region', { name: 'Your favorite' })?.querySelector('h3')?.textContent ?? null

// The list holds still while a star plays, then rows fold and slide; wait that out.
const settled = { timeout: 3000 }

describe('board list', () => {
  it('features the first favorite in a card, then lists the other favorites, latest first, then the rest newest first', async () => {
    seedBoard('Ranked', [], { is_favorite: true, favorited_at: '2026-11-03T00:00:00.000000Z' })
    seedBoard('Turbo', [])
    seedBoard('Captains Mode', [], { is_favorite: true, favorited_at: '2026-11-02T00:00:00.000000Z' })
    seedBoard('Ability Draft', [])
    seedBoard('Offlane', [], { is_favorite: true, favorited_at: '2026-11-04T00:00:00.000000Z' })
    renderApp('/')

    await screen.findByText('Ranked')
    expect(featuredName()).toBe('Captains Mode')
    expect(boardNames()).toEqual(['Captains Mode', 'Offlane', 'Ranked', 'Ability Draft', 'Turbo'])
  })

  it('shows no card while nothing is starred', async () => {
    seedBoard('Turbo', [])
    renderApp('/')

    await screen.findByText('Turbo')
    expect(featuredName()).toBeNull()
  })

  it('puts a newly favorited board at the top of the list, under the card', async () => {
    seedBoard('Turbo', [])
    seedBoard('Ranked', [], { is_favorite: true })
    seedBoard('Captains Mode', [], { is_favorite: true })
    const { user } = renderApp('/')

    await screen.findByText('Turbo')
    expect(boardNames()).toEqual(['Ranked', 'Captains Mode', 'Turbo'])

    await user.click(within(row('Turbo')).getByTitle('Favorite board'))

    // On top once the star has played, and still on top once the list is refetched with the server's favorited_at.
    await waitFor(() => expect(boardNames()).toEqual(['Ranked', 'Turbo', 'Captains Mode']), settled)
    await waitFor(() => expect(db.boards[0].favorited_at).not.toBeNull())
    expect(boardNames()).toEqual(['Ranked', 'Turbo', 'Captains Mode'])
  })

  it('moves the first favorite from the list into the card', async () => {
    seedBoard('Ranked', [])
    const board = seedBoard('Turbo', [])
    seedBoard('Ability Draft', [])
    const { user } = renderApp('/')

    await screen.findByText('Turbo')
    expect(boardNames()).toEqual(['Ability Draft', 'Turbo', 'Ranked'])

    await user.click(within(row('Turbo')).getByTitle('Favorite board'))

    // The star fills where it was clicked; then the row leaves the list for the card.
    expect(within(row('Turbo')).getByTitle('Unfavorite board')).toBeInTheDocument()
    await waitFor(() => expect(featuredName()).toBe('Turbo'), settled)
    await waitFor(() => expect(boardNames()).toEqual(['Turbo', 'Ability Draft', 'Ranked']), settled)
    await waitFor(() => expect(db.boards.find((b) => b.id === board.id)!.is_favorite).toBe(true))
  })

  it('hands the card to the next favorite when it is unstarred, and drops it after the last', async () => {
    seedBoard('Ranked', [], { is_favorite: true, favorited_at: '2026-11-02T00:00:00.000000Z' })
    seedBoard('Turbo', [], { is_favorite: true, favorited_at: '2026-11-03T00:00:00.000000Z' })
    const { user } = renderApp('/')

    await screen.findByText('Turbo')
    expect(featuredName()).toBe('Ranked')

    await user.click(within(row('Ranked')).getByTitle('Unfavorite board'))
    await waitFor(() => expect(boardNames()).toEqual(['Turbo', 'Ranked']), settled)
    expect(featuredName()).toBe('Turbo')

    await user.click(within(row('Turbo')).getByTitle('Unfavorite board'))
    await waitFor(() => expect(featuredName()).toBeNull(), settled)
    await waitFor(() => expect(boardNames()).toEqual(['Turbo', 'Ranked']), settled)
  })

  it('favorites a board before the server answers, and undoes it if the save fails', async () => {
    let release!: () => void
    const answered = new Promise<void>((resolve) => (release = resolve))
    server.use(
      http.put(`${API}/boards/:slug/favorite`, async () => {
        await answered
        return HttpResponse.json({ message: 'Server Error' }, { status: 500 })
      })
    )
    seedBoard('Turbo', [])
    seedBoard('Ranked', [])
    const { user } = renderApp('/')

    await screen.findByText('Turbo')
    await user.click(within(row('Turbo')).getByTitle('Favorite board'))

    // In the card while the request is still pending.
    await waitFor(() => expect(featuredName()).toBe('Turbo'), settled)

    release()

    // The save failed, so the list is refetched and matches the server again.
    await waitFor(() => expect(featuredName()).toBeNull(), settled)
    await waitFor(() => expect(boardNames()).toEqual(['Ranked', 'Turbo']), settled)
    expect(within(row('Turbo')).getByTitle('Favorite board')).toBeInTheDocument()
  })

  it("offers a retry when the boards can't be loaded", async () => {
    let fail = true
    server.use(http.get(`${API}/boards`, () => (fail ? HttpResponse.json({}, { status: 500 }) : undefined)))
    seedBoard('Turbo', [])
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const { user } = renderApp('/')

    // Skip past React Query's retries (3, with backoff) before it gives up.
    for (let i = 0; i < 20 && !screen.queryByRole('alert'); i++) await vi.advanceTimersByTimeAsync(500)
    vi.useRealTimers()
    expect(screen.getByRole('alert')).toHaveTextContent("Couldn't load your boards")

    fail = false
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('Turbo')).toBeInTheDocument()
  })

  it('opens an unsaved new board from New Board', async () => {
    const { user } = renderApp('/')

    await user.click(await screen.findByRole('button', { name: 'New Board' }))

    expect(await screen.findByRole('region', { name: 'New board for' })).toBeInTheDocument()
    expect(currentPath()).toBe('/b/new')
    expect(db.boards).toHaveLength(0)
  })

  it('shows a skeleton while the boards load', async () => {
    let release!: () => void
    const answered = new Promise<void>((resolve) => (release = resolve))
    server.use(
      http.get(`${API}/boards`, async () => {
        await answered
      })
    )
    seedBoard('Turbo', [])
    renderApp('/')

    expect(await screen.findByRole('status')).toHaveTextContent('Loading your boards')

    release()

    expect(await screen.findByText('Turbo')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('invites a user with no boards to create one', async () => {
    const { user } = renderApp('/')

    expect(await screen.findByText('Build your hero grid')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'New board' }))

    expect(await screen.findByRole('region', { name: 'New board for' })).toBeInTheDocument()
    expect(currentPath()).toBe('/b/new')
  })

  it('opens a board from the list', async () => {
    seedBoard('Turbo', [{ name: 'Carries', heroes: ['Axe'] }])
    const { user } = renderApp('/')

    await user.click(await screen.findByText('Turbo'))

    expect(await screen.findByDisplayValue('Carries')).toBeInTheDocument()
  })

  it('sends unknown URLs to the board list', async () => {
    renderApp('/no-such-page')

    expect(await screen.findByRole('button', { name: 'New Board' })).toBeInTheDocument()
    expect(currentPath()).toBe('/')
  })

  it('goes Home from the account menu', async () => {
    const { user } = renderApp('/account')

    await user.click(await screen.findByTitle('Account menu'))
    await user.click(await screen.findByRole('menuitem', { name: 'Home' }))

    await waitFor(() => expect(currentPath()).toBe('/'))
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
  })

  it('links to GitHub and X from the account menu, in a new tab', async () => {
    const { user } = renderApp('/')

    await user.click(await screen.findByTitle('Account menu'))

    const github = await screen.findByRole('menuitem', { name: 'GitHub' })
    expect(github).toHaveAttribute('href', 'https://github.com/srph/smarf')
    expect(github).toHaveAttribute('target', '_blank')
    expect(screen.getByRole('menuitem', { name: 'Twitter (X)' })).toHaveAttribute('href', 'https://x.com/_srph')
    expect(screen.queryByRole('menuitem', { name: 'Account Settings' })).not.toBeInTheDocument()
  })

  it('tags each board with its game', async () => {
    seedBoard('Offlane pool', [])
    seedBoard('Lane partners', [], { game: 'deadlock' })
    renderApp('/')

    await screen.findByText('Lane partners')
    expect(within(row('Lane partners')).getByText('Deadlock')).toBeInTheDocument()
    expect(within(row('Offlane pool')).getByText('Dota 2')).toBeInTheDocument()
  })
})
