import { describe, expect, test } from 'vitest'
import { type Game, type Hero, type HeroAttribute } from '~/src/types/api'
import { CATEGORY_HEADER_HEIGHT } from '~/src/contexts/board-list/constants'
import { DEADLOCK_BLANK_SLATE_NAMES } from '~/src/routes/app.boards.new/starts/deadlock-blank-slate-start'
import { DEADLOCK_TIER_LIST_NAMES } from '~/src/routes/app.boards.new/starts/deadlock-tier-list-start'
import { DOTA_BLANK_SLATE_NAMES } from '~/src/routes/app.boards.new/starts/dota-blank-slate-start'
import { DOTA_TIER_LIST_NAMES } from '~/src/routes/app.boards.new/starts/dota-tier-list-start'
import { STARTS } from '~/src/routes/app.boards.new/starts/starts'
import { resolveStart, type StartCategory } from '~/src/routes/app.boards.new/starts/start'
import { DEADLOCK_HERO_NAMES } from './support/deadlock-hero-names'
import { DOTA_HERO_NAMES } from './support/dota-hero-names'

const ATTRIBUTES: HeroAttribute[] = ['strength', 'agility', 'intelligence', 'universal']

// Every real hero of both games, sorted by name like the API. Dota's take attributes in turn so each group has some.
const HEROES: Hero[] = [
  ...DOTA_HERO_NAMES.map((name, i) => ({
    id: `dota-${i}`,
    game: 'dota' as const,
    name,
    thumbnail: `https://cdn.test/${i}.png`,
    attribute: ATTRIBUTES[i % ATTRIBUTES.length]
  })),
  ...DEADLOCK_HERO_NAMES.map((name, i) => ({
    id: `deadlock-${i}`,
    game: 'deadlock' as const,
    name,
    thumbnail: `/heroes/deadlock/${i}.webp`,
    attribute: null
  }))
].toSorted((a, b) => a.name.localeCompare(b.name))

const overlaps = (a: StartCategory, b: StartCategory) =>
  a.x_position < b.x_position + b.width &&
  b.x_position < a.x_position + a.width &&
  a.y_position < b.y_position + CATEGORY_HEADER_HEIGHT + b.height &&
  b.y_position < a.y_position + CATEGORY_HEADER_HEIGHT + a.height

const ALL_STARTS = (Object.keys(STARTS) as Game[]).flatMap((game) =>
  STARTS[game].map((start) => [`${game} ${start.name}`, start] as const)
)

describe('new board starts', () => {
  // A start skips a name the hero list lacks, so a renamed hero would quietly go missing from it.
  test.each([
    ['Dota Tier List', DOTA_TIER_LIST_NAMES, DOTA_HERO_NAMES],
    ['Dota Blank Slate', DOTA_BLANK_SLATE_NAMES, DOTA_HERO_NAMES],
    ['Deadlock Tier List', DEADLOCK_TIER_LIST_NAMES, DEADLOCK_HERO_NAMES],
    ['Deadlock Blank Slate', DEADLOCK_BLANK_SLATE_NAMES, DEADLOCK_HERO_NAMES]
  ])('%s names only heroes that exist', (_, names, heroes) => {
    expect(names.filter((name) => !heroes.includes(name))).toEqual([])
  })

  test.each(ALL_STARTS)("%s's categories don't overlap", (_, start) => {
    const { categories } = resolveStart(start, HEROES)
    const pairs = categories.flatMap((a, i) => categories.slice(i + 1).map((b) => [a, b] as const))
    expect(pairs.filter(([a, b]) => overlaps(a, b)).map(([a, b]) => `${a.name} / ${b.name}`)).toEqual([])
  })

  test.each(ALL_STARTS)('%s places only its own game’s heroes', (_, start) => {
    const { categories } = resolveStart(start, HEROES)
    expect(new Set(categories.flatMap((c) => c.heroes.map((hero) => hero.game)))).toEqual(new Set([start.game]))
  })

  test('Dota Default places every hero once, by attribute', () => {
    const { categories } = resolveStart(STARTS.dota[0], HEROES)
    expect(categories.map((c) => c.name)).toEqual(['Strength', 'Agility', 'Intelligence', 'Universal'])
    expect(categories.flatMap((c) => c.heroes).length).toBe(DOTA_HERO_NAMES.length)
  })

  test('Deadlock Default places every hero once, A to Z', () => {
    const { categories } = resolveStart(STARTS.deadlock[0], HEROES)
    expect(categories.map((c) => c.name)).toEqual(['All Heroes'])
    expect(categories[0].heroes.map((hero) => hero.name)).toEqual(DEADLOCK_HERO_NAMES.toSorted())
  })

  test('Dota Tier List runs S and F, then A to D', () => {
    const { categories } = resolveStart(STARTS.dota[1], HEROES)
    expect(categories.map((c) => c.name)).toEqual(['S Tier', 'F Tier', 'A Tier', 'B Tier', 'C Tier', 'D Tier'])
  })

  test('Deadlock Tier List runs S+ and C, then S to B, and places every hero once', () => {
    const { categories } = resolveStart(STARTS.deadlock[1], HEROES)
    expect(categories.map((c) => c.name)).toEqual(['S+ Tier', 'C Tier', 'S Tier', 'A Tier', 'B Tier'])
    expect(categories.flatMap((c) => c.heroes.map((hero) => hero.name)).toSorted()).toEqual(
      DEADLOCK_HERO_NAMES.toSorted()
    )
  })

  test('Dota Tier List glows with Bounty Hunter', () => {
    expect(resolveStart(STARTS.dota[1], HEROES).glow?.name).toBe('Bounty Hunter')
  })
})
