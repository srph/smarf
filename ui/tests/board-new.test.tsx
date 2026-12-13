import { describe, expect, it } from 'vitest'
import { waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { API, server } from './support/handlers'
import { db } from './support/db'
import { currentPath, renderApp, screen } from './support/render'

type User = ReturnType<typeof renderApp>['user']

const games = () => screen.findByRole('region', { name: 'New board for' })
const tray = () => screen.findByRole('region', { name: /^Start this .+ board with$/ })

/** The tray's first step: choose the board's game. Resolves to the second step, its starts. */
const chooseGame = async (user: User, game: 'Dota 2' | 'Deadlock') => {
  await user.click(within(await games()).getByRole('button', { name: new RegExp(`^${game}`) }))
  return tray()
}

describe('new board', () => {
  it('asks for the game first: Dota 2 or Deadlock', async () => {
    renderApp('/b/new')

    const choices = within(await games()).getAllByRole('button')
    expect(choices).toHaveLength(2)
    expect(choices[0]).toHaveAccessibleName(/^Dota 2/)
    expect(choices[1]).toHaveAccessibleName(/^Deadlock\s*New/)
  })

  it('offers Default, Tier List and Blank Slate, and saves nothing yet', async () => {
    const { user } = renderApp('/b/new')

    const starts = within(await chooseGame(user, 'Dota 2')).getAllByRole('button', { name: /^(?!Choose)/ })
    expect(starts).toHaveLength(3)
    // The previews are decorative, so each button is named by its start's name and description
    expect(starts[0]).toHaveAccessibleName(/^Default/)
    expect(starts[1]).toHaveAccessibleName(/^Tier List/)
    expect(starts[2]).toHaveAccessibleName(/^Blank Slate/)
    expect(db.boards).toHaveLength(0)
  })

  it('creates the board from the chosen start and opens it in place of /b/new', async () => {
    const { user } = renderApp('/')
    await user.click(await screen.findByRole('button', { name: 'New Board' }))

    await user.click(within(await chooseGame(user, 'Dota 2')).getByRole('button', { name: /Tier List/ }))

    expect(await screen.findByDisplayValue('A Tier')).toBeInTheDocument()
    expect(db.boards).toHaveLength(1)
    expect(db.categories.map((category) => category.name)).toEqual([
      'S Tier',
      'F Tier',
      'A Tier',
      'B Tier',
      'C Tier',
      'D Tier'
    ])
    // The tiers arrive coloured, warm to cool; F has none.
    expect(db.categories.map((category) => category.color)).toEqual(['red', null, 'orange', 'amber', 'emerald', 'blue'])
    expect(currentPath()).toBe(`/b/${db.boards[0].slug}`)

    // Back skips /b/new: it goes where New Board was clicked.
    window.history.back()
    await waitFor(() => expect(currentPath()).toBe('/'))
  })

  it('creates nothing when left without choosing', async () => {
    const { user } = renderApp('/b/new')
    await chooseGame(user, 'Dota 2')

    await user.click(screen.getByRole('link', { name: /smarf/i }))

    await waitFor(() => expect(currentPath()).toBe('/'))
    expect(db.boards).toHaveLength(0)
  })

  it('folds into "Creating Tier List" while it saves, then hands over to the dock', async () => {
    let release!: () => void
    const answered = new Promise<void>((resolve) => (release = resolve))
    server.use(
      // Returns nothing, so the fake API's own handler answers once it's released
      http.post(`${API}/boards`, async () => {
        await answered
      })
    )
    const { user } = renderApp('/b/new')
    await user.click(within(await chooseGame(user, 'Dota 2')).getByRole('button', { name: /Tier List/ }))

    expect(await screen.findByRole('region', { name: 'Creating Tier List' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('Creating Tier List')).toBeInTheDocument()

    release()

    expect(await screen.findByDisplayValue('A Tier')).toBeInTheDocument()
    // The dock carries "Creating …" over, then swaps it for its own row (on timers: jsdom has no layout to animate).
    await waitFor(() => expect(screen.queryByText(/^Creating/)).not.toBeInTheDocument(), { timeout: 3000 })
    expect(screen.getByRole('button', { name: 'Rename board' })).toBeInTheDocument()
    // The hand-over's router state is cleared, so a refresh wouldn't replay it
    expect((window.history.state as { usr?: unknown } | null)?.usr ?? null).toBeNull()
  })

  it('brings the tray back with its error when the save fails, and lets you choose again', async () => {
    server.use(
      http.post(`${API}/boards`, () => HttpResponse.json({ message: 'Server Error' }, { status: 500 }), { once: true })
    )
    const { user } = renderApp('/b/new')
    await user.click(within(await chooseGame(user, 'Dota 2')).getByRole('button', { name: /Tier List/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't create the board. Choose again.")
    expect(db.boards).toHaveLength(0)

    await user.click(within(await tray()).getByRole('button', { name: /Blank Slate/ }))

    expect(await screen.findByDisplayValue('Grief Squad')).toBeInTheDocument()
    expect(db.boards).toHaveLength(1)
  })

  it('stays where you went if you leave while it saves', async () => {
    let release!: () => void
    const answered = new Promise<void>((resolve) => (release = resolve))
    server.use(
      // Returns nothing, so the fake API's own handler answers once it's released
      http.post(`${API}/boards`, async () => {
        await answered
      })
    )
    const { user } = renderApp('/b/new')
    await user.click(within(await chooseGame(user, 'Dota 2')).getByRole('button', { name: /Default/ }))
    await screen.findByRole('region', { name: 'Creating Default' })

    await user.click(screen.getByRole('link', { name: /smarf/i }))
    await waitFor(() => expect(currentPath()).toBe('/'))
    release()

    // The board is still created, and shows on Home, but nothing pulls you to it.
    expect(await screen.findByText('Untitled')).toBeInTheDocument()
    expect(currentPath()).toBe('/')
  })

  it('creates a Deadlock board from Deadlock’s starts, with Deadlock’s heroes', async () => {
    const { user } = renderApp('/b/new')

    const starts = await chooseGame(user, 'Deadlock')
    expect(starts).toHaveAccessibleName('Start this Deadlock board with')
    await user.click(within(starts).getByRole('button', { name: /Blank Slate/ }))

    expect(await screen.findByDisplayValue('Grief Squad')).toBeInTheDocument()
    expect(db.boards.map((board) => board.game)).toEqual(['deadlock'])
    expect(db.pivots.map((pivot) => pivot.hero_id)).toEqual(['hero-haze', 'hero-abrams', 'hero-bebop', 'hero-viscous'])
  })

  it('goes back to the games from the starts', async () => {
    const { user } = renderApp('/b/new')

    await user.click(within(await chooseGame(user, 'Deadlock')).getByRole('button', { name: 'Choose another game' }))
    await chooseGame(user, 'Dota 2')

    expect(await tray()).toHaveAccessibleName('Start this Dota 2 board with')
  })
})
