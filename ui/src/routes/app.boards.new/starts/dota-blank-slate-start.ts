import { categoryInitialWidth } from '~/src/contexts/board-list/utils'
import { type Start, byName, startCategory } from './start'

const CATEGORIES = [
  ['Pubstomp', ['Lion', 'Bounty Hunter']],
  ['Grief Squad', ['Keeper of the Light', 'Techies']]
] as const

// New category's width, side by side, 32px apart
const WIDTH = categoryInitialWidth('dota')
const GAP = 32

/** Two small categories to make your own. */
const dotaBlankSlateStart: Start = {
  id: 'blank-slate',
  game: 'dota',
  name: 'Blank Slate',
  description: 'Two small categories to rename, fill or delete.',
  glow: 'Lion',
  layout: (heroes) =>
    CATEGORIES.map(([name, names], i) =>
      startCategory('dota', name, byName(heroes, names), {
        width: WIDTH,
        x: i * (WIDTH + GAP),
        y: 0
      })
    )
}

/** Every hero name the blank slate places, for the test that checks they all exist. */
const DOTA_BLANK_SLATE_NAMES = CATEGORIES.flatMap(([, names]) => names)

export { DOTA_BLANK_SLATE_NAMES, dotaBlankSlateStart }
