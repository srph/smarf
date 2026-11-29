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

const rowNames = (name: string) =>
  within(section(name))
    .getAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent)

describe('admin page', () => {
  it('lists the newest users with their board counts', async () => {
    signInAsAdmin()
    db.users.push({ ...OTHER_USER })
    seedBoard('Ranked', [], { user_id: OTHER_USER.id })
    seedBoard('Turbo', [], { user_id: OTHER_USER.id })
    renderApp('/admin')

    await within(await screen.findByRole('region', { name: 'Recent Users' })).findByText('Butcher (@pudge)')
    expect(rowNames('Recent Users')).toEqual(['Butcher (@pudge)', 'Test User (@testuser)'])
    expect(within(section('Recent Users')).getByText('2 boards')).toBeInTheDocument()
    expect(within(section('Recent Users')).getByText('pudge@example.com')).toBeInTheDocument()
  })

  it("lists everyone's newest boards, linking only the public ones", async () => {
    signInAsAdmin()
    db.users.push({ ...OTHER_USER })
    seedBoard('Ranked', [{ name: 'Carries', heroes: ['Axe', 'Lion'] }], { user_id: OTHER_USER.id })
    const turbo = seedBoard('Turbo', [], { is_public: true })
    renderApp('/admin')

    await within(await screen.findByRole('region', { name: 'Recent Boards' })).findByText('Ranked')
    expect(rowNames('Recent Boards')).toEqual(['Turbo', 'Ranked'])

    const boards = section('Recent Boards')
    expect(within(boards).getByRole('link', { name: 'Turbo' })).toHaveAttribute('href', `/b/${turbo.slug}`)
    expect(within(boards).queryByRole('link', { name: 'Ranked' })).not.toBeInTheDocument()
    expect(within(boards).getByTitle('Private')).toBeInTheDocument()
    expect(within(boards).getByText('Butcher (@pudge)')).toBeInTheDocument()
    expect(within(boards).getByText('1 category · 2 heroes')).toBeInTheDocument()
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
