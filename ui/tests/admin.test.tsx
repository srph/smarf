import { describe, expect, it } from 'vitest'
import { waitFor, within } from '@testing-library/react'
import { ADMIN_EMAIL, db, seedBoard, TEST_USER, type DbUser } from './support/db'
import { currentPath, renderApp, screen } from './support/render'

const OTHER_USER: DbUser = {
  id: 'user-2',
  name: 'Pudge',
  discord_id: '1002',
  discord_username: 'pudge',
  discord_global_name: 'Butcher',
  email: 'pudge@example.com',
  avatar: null
}

const signInAsAdmin = () => {
  db.users[0] = { ...TEST_USER, email: ADMIN_EMAIL }
}

const section = (name: string) => screen.getByRole('region', { name })

// Each body row's cells, as text (the header row is left out).
const rows = (name: string) =>
  within(section(name))
    .getAllByRole('row')
    .slice(1)
    .map((row) =>
      within(row)
        .getAllByRole('cell')
        .map((cell) => cell.textContent)
    )

describe('admin page', () => {
  it('lists the newest users with their board counts', async () => {
    signInAsAdmin()
    db.users.push({ ...OTHER_USER })
    seedBoard('Ranked', [], { user_id: OTHER_USER.id })
    seedBoard('Turbo', [], { user_id: OTHER_USER.id })
    renderApp('/admin')

    await within(await screen.findByRole('region', { name: 'Recent Users' })).findByText('Butcher (@pudge)')
    expect(rows('Recent Users').map(([name, email, boards]) => [name, email, boards])).toEqual([
      ['Butcher (@pudge)', 'pudge@example.com', '2'],
      ['Test User (@testuser)', ADMIN_EMAIL, '0']
    ])
  })

  it("lists everyone's newest boards, linking only the public ones", async () => {
    signInAsAdmin()
    db.users.push({ ...OTHER_USER })
    seedBoard('Ranked', [{ name: 'Carries', heroes: ['Axe', 'Lion'] }], { user_id: OTHER_USER.id })
    const turbo = seedBoard('Turbo', [], { is_public: true })
    renderApp('/admin')

    await within(await screen.findByRole('region', { name: 'Recent Boards' })).findByText('Ranked')
    expect(rows('Recent Boards').map((cells) => cells.slice(0, 4))).toEqual([
      ['Turbo', 'Test User (@testuser)', '0', '0'],
      ['Ranked', 'Butcher (@pudge)', '1', '2']
    ])

    const boards = section('Recent Boards')
    expect(within(boards).getByRole('link', { name: 'Turbo' })).toHaveAttribute('href', `/b/${turbo.slug}`)
    expect(within(boards).queryByRole('link', { name: 'Ranked' })).not.toBeInTheDocument()
    expect(within(boards).getByTitle('Private')).toBeInTheDocument()
  })

  it('shows how long ago each user joined, with the full GMT+8 date in a tooltip', async () => {
    signInAsAdmin()
    db.users[0].created_at = '2020-01-02T03:04:05.000000Z'
    const { user } = renderApp('/admin')

    const joined = await within(await screen.findByRole('region', { name: 'Recent Users' })).findByText(/y ago$/)
    await user.hover(joined)

    expect(await screen.findByText('(GMT+8) Jan 2, 2020 11:04:05')).toBeInTheDocument()
  })

  it('shows Admin in the account menu for the admin only', async () => {
    signInAsAdmin()
    const { user } = renderApp('/')

    await user.click(await screen.findByTitle('Account menu'))
    await user.click(await screen.findByRole('menuitem', { name: 'Admin' }))

    expect(currentPath()).toBe('/admin')
  })

  it('sends anyone else home, without an Admin item', async () => {
    const { user } = renderApp('/admin')

    await waitFor(() => expect(currentPath()).toBe('/'))

    await user.click(await screen.findByTitle('Account menu'))
    await screen.findByRole('menuitem', { name: 'Home' })
    expect(screen.queryByRole('menuitem', { name: 'Admin' })).not.toBeInTheDocument()
  })
})
