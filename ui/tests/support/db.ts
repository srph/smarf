// In-memory stand-in for the Laravel API's data, shaped like its JSON responses.
// Each test starts from `resetDb()`; tests can seed more with the helpers below.

import { type CategoryColor, type Game } from '~/src/types/api'

export interface DbHero {
  id: string
  game: Game
  name: string
  thumbnail: string
  attribute: 'strength' | 'agility' | 'intelligence' | 'universal' | null
}

export interface DbPivot {
  id: string
  category_id: string
  hero_id: string
  order: number
}

export interface DbCategory {
  id: string
  board_id: string
  name: string
  color: CategoryColor | null
  x_position: number
  y_position: number
  width: number
  height: number
  created_at: string
  updated_at: string
}

export interface DbBoard {
  id: string
  slug: string
  user_id: string
  name: string
  game: Game
  is_favorite: boolean | null
  favorited_at: string | null
  is_public: boolean
  created_at: string
  updated_at: string
}

export interface DbUser {
  id: string
  discord_id: string
  discord_username: string | null
  discord_global_name: string | null
  name: string
  email: string | null
  avatar: string | null
  /** When they joined; NOW unless a test sets it. */
  created_at?: string
}

/** Like the API's User::ADMIN_EMAIL: the one user who may open the admin page. */
export const ADMIN_EMAIL = 'seraphipod@gmail.com'

const NOW = '2026-11-01T00:00:00.000000Z'

const hero = (name: string, attribute: DbHero['attribute'], game: Game = 'dota'): DbHero => ({
  id: `hero-${name.toLowerCase().replace(/\W+/g, '-')}`,
  game,
  name,
  thumbnail: `https://cdn.test/heroes/${name.toLowerCase()}.png`,
  attribute
})

// Sorted by name, like the API
export const HEROES: DbHero[] = [
  hero('Abaddon', 'universal'),
  hero('Abrams', null, 'deadlock'),
  hero('Anti-Mage', 'agility'),
  hero('Axe', 'strength'),
  hero('Bebop', null, 'deadlock'),
  hero('Crystal Maiden', 'intelligence'),
  hero('Haze', null, 'deadlock'),
  hero('Juggernaut', 'agility'),
  hero('Lion', 'intelligence'),
  hero('Viscous', null, 'deadlock')
]

export const TEST_USER: DbUser = {
  id: 'user-1',
  name: 'Test User',
  discord_id: '1001',
  discord_username: 'testuser',
  discord_global_name: 'Test User',
  email: 'test@example.com',
  avatar: null
}

export const TEST_TOKEN = 'test-token'

/** A code Discord "sent back" for TEST_USER. Like a real one, it works once. */
export const DISCORD_CODE = 'discord-code'

let seq = 0
export const nextId = (prefix: string) => `${prefix}-${++seq}`

const SLUG_ALPHABET = 'bcdfghjkmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ23456789'

/** Six characters from the API's alphabet, mixed case like real slugs, and a new one each call. */
export const nextSlug = () => {
  let n = ++seq * 7919
  let slug = ''
  for (let i = 0; i < 6; i++) {
    slug = SLUG_ALPHABET[n % SLUG_ALPHABET.length] + slug
    n = Math.floor(n / SLUG_ALPHABET.length)
  }
  return slug
}

export const db = {
  users: [] as DbUser[],
  boards: [] as DbBoard[],
  categories: [] as DbCategory[],
  pivots: [] as DbPivot[],
  /** Valid bearer tokens → user id. */
  tokens: new Map<string, string>(),
  /** Unused Discord codes → user id. */
  discordCodes: new Map<string, string>()
}

export function resetDb() {
  seq = 0
  db.users = [{ ...TEST_USER }]
  db.boards = []
  db.categories = []
  db.pivots = []
  db.tokens = new Map([[TEST_TOKEN, TEST_USER.id]])
  db.discordCodes = new Map([[DISCORD_CODE, TEST_USER.id]])
}

export function findHero(name: string) {
  const found = HEROES.find((h) => h.name === name)
  if (!found) throw new Error(`No test hero named ${name}`)
  return found
}

/** Seed a board with categories, each listing hero names in order. */
export function seedBoard(
  name: string,
  categories: Array<{
    name: string
    heroes?: string[]
    x?: number
    y?: number
    width?: number
    color?: CategoryColor
  }>,
  opts: {
    is_favorite?: boolean
    favorited_at?: string
    updated_at?: string
    is_public?: boolean
    user_id?: string
    game?: Game
  } = {}
): DbBoard {
  const board: DbBoard = {
    id: nextId('board'),
    slug: nextSlug(),
    user_id: opts.user_id ?? TEST_USER.id,
    name,
    game: opts.game ?? 'dota',
    is_favorite: opts.is_favorite ?? null,
    favorited_at: opts.is_favorite ? (opts.favorited_at ?? NOW) : null,
    is_public: opts.is_public ?? false,
    created_at: NOW,
    updated_at: opts.updated_at ?? NOW
  }
  db.boards.push(board)

  categories.forEach((c, i) => {
    const category: DbCategory = {
      id: nextId('category'),
      board_id: board.id,
      name: c.name,
      color: c.color ?? null,
      x_position: c.x ?? 0,
      y_position: c.y ?? i * 200,
      width: c.width ?? 300,
      height: 120,
      created_at: NOW,
      updated_at: NOW
    }
    db.categories.push(category)
    ;(c.heroes ?? []).forEach((heroName, j) => {
      db.pivots.push({
        id: nextId('pivot'),
        category_id: category.id,
        hero_id: findHero(heroName).id,
        order: (j + 1) * 65536
      })
    })
  })

  return board
}

/** A board as `GET /boards` lists it: no categories, just how many it has and how many heroes they hold. */
export function boardSummaryJson(board: DbBoard) {
  const categoryIds = db.categories.filter((c) => c.board_id === board.id).map((c) => c.id)
  return {
    ...board,
    categories_count: categoryIds.length,
    heroes_count: db.pivots.filter((p) => categoryIds.includes(p.category_id)).length
  }
}

/** A user as `GET /admin/users` lists them: with when they joined and how many boards they have. */
export function adminUserJson(user: DbUser) {
  return {
    ...user,
    created_at: user.created_at ?? NOW,
    boards_count: db.boards.filter((b) => b.user_id === user.id).length
  }
}

/** Anyone's board as `GET /admin/boards` lists it: a summary, with the owner's names. */
export function adminBoardJson(board: DbBoard) {
  const owner = db.users.find((u) => u.id === board.user_id)!
  return {
    ...boardSummaryJson(board),
    owner: {
      id: owner.id,
      name: owner.name,
      avatar: owner.avatar,
      discord_username: owner.discord_username,
      discord_global_name: owner.discord_global_name
    }
  }
}

/** A board as `GET /boards/:slug` returns it: with its categories and heroes, and the owner's id, name and avatar. */
export function boardJson(board: DbBoard) {
  const owner = db.users.find((u) => u.id === board.user_id)
  return {
    ...board,
    owner: owner && { id: owner.id, name: owner.name, avatar: owner.avatar },
    categories: db.categories.filter((c) => c.board_id === board.id).map(categoryJson)
  }
}

export function categoryJson(category: DbCategory) {
  return {
    ...category,
    heroes: db.pivots
      .filter((p) => p.category_id === category.id)
      .toSorted((a, b) => a.order - b.order)
      .map((p) => ({ ...HEROES.find((h) => h.id === p.hero_id)!, pivot: { ...p } }))
  }
}

/** Hero names in a category, in display order. */
export function heroNamesIn(categoryName: string, boardId?: string) {
  const category = db.categories.find((c) => c.name === categoryName && (!boardId || c.board_id === boardId))
  if (!category) throw new Error(`No category named ${categoryName}`)
  return categoryJson(category).heroes.map((h) => h.name)
}
