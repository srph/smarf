import { categoryInitialWidth } from '~/src/contexts/board-list/utils'
import { type Start, byName, startCategory } from './start'

const CATEGORIES = [
  ['Pubstomp', ['Haze', 'Abrams']],
  ['Grief Squad', ['Bebop', 'Viscous']]
] as const

// New category's width, side by side, 32px apart
const WIDTH = categoryInitialWidth('deadlock')
const GAP = 32

/** Two small categories to make your own. */
const deadlockBlankSlateStart: Start = {
  id: 'blank-slate',
  game: 'deadlock',
  name: 'Blank Slate',
  description: 'Two small categories to rename, fill or delete.',
  glow: 'Bebop',
  layout: (heroes) =>
    CATEGORIES.map(([name, names], i) =>
      startCategory('deadlock', name, byName(heroes, names), { width: WIDTH, x: i * (WIDTH + GAP), y: 0 })
    )
}

/** Every hero name the blank slate places, for the test that checks they all exist. */
const DEADLOCK_BLANK_SLATE_NAMES = CATEGORIES.flatMap(([, names]) => names)

export { DEADLOCK_BLANK_SLATE_NAMES, deadlockBlankSlateStart }
