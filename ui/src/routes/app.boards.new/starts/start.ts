import { CATEGORY_HEADER_HEIGHT, CATEGORY_HERO_CONTAINER_TOTAL_PADDING } from '~/src/contexts/board-list/constants'
import { categoryHeroCell, getCategoryHeight } from '~/src/contexts/board-list/utils'
import { type Category, type CategoryColor, type Game, type Hero } from '~/src/types/api'

/** A category a start lays out: what POST /boards takes, with whole heroes so the previews can show them. */
type StartCategory = Pick<Category, 'name' | 'color' | 'x_position' | 'y_position' | 'width' | 'height'> & {
  heroes: Hero[]
}

/** A way to start a new board for a game. `layout` places its categories once that game's heroes have loaded. */
interface Start {
  id: 'default' | 'tier-list' | 'blank-slate'
  game: Game
  name: string
  description: string
  /** The hero whose portrait glows, blurred, behind the start's preview. */
  glow: string
  layout: (heroes: Hero[]) => StartCategory[]
}

/** A start laid out with the loaded heroes. */
type ResolvedStart = Omit<Start, 'layout' | 'glow'> & { glow: Hero | undefined; categories: StartCategory[] }

/** The space between a start's categories. */
const START_GAP = 12

/** A category `width` wide at (x, y), as tall as its game's heroes need. Grey unless it's given a colour. */
const startCategory = (
  game: Game,
  name: string,
  heroes: Hero[],
  { width, x, y, color = null }: { width: number; x: number; y: number; color?: CategoryColor | null }
): StartCategory => ({
  name,
  color,
  heroes,
  x_position: x,
  y_position: y,
  width,
  height: getCategoryHeight({ categoryWidth: width, heroCount: heroes.length, game })
})

/** The width that fits `count` of a game's heroes a row (the add button takes a place like a hero). */
const heroesWide = (game: Game, count: number) =>
  categoryHeroCell(game).width * count + CATEGORY_HERO_CONTAINER_TOTAL_PADDING

/** Where a category's card ends: its header, then its hero tray. */
const startCategoryBottom = (category: StartCategory) => category.y_position + CATEGORY_HEADER_HEIGHT + category.height

/** Heroes by name, in the order given. A name the hero list lacks is skipped; a test checks every name resolves. */
const byName = (heroes: Hero[], names: readonly string[]) =>
  names.flatMap((name) => heroes.find((hero) => hero.name === name) ?? [])

/** Lays a start out with its own game's heroes; `heroes` may hold every game's. */
const resolveStart = ({ layout, glow, ...start }: Start, heroes: Hero[]): ResolvedStart => {
  const own = heroes.filter((hero) => hero.game === start.game)
  return { ...start, glow: own.find((hero) => hero.name === glow), categories: layout(own) }
}

export {
  type ResolvedStart,
  type Start,
  type StartCategory,
  START_GAP,
  byName,
  heroesWide,
  resolveStart,
  startCategory,
  startCategoryBottom
}
