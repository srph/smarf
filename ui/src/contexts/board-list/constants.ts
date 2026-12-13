import { type Game } from '~/src/types/api'

export const BOARD_WORKSPACE_ALLOWANCE = 800

/**
 * A hero's portrait in a category, by the board's game. Dota's are wide (16:9); Deadlock's are tall (the wiki's 280×380
 * gloat portraits, cropped a little). `categoryHeroCell` and `categoryInitialWidth` (utils.ts) build on it.
 */
export const CATEGORY_HERO_SIZE: Record<Game, { width: number; height: number }> = {
  dota: { width: 80, height: 45 },
  deadlock: { width: 44, height: 60 }
}
export const CATEGORY_HERO_X_TOTAL_PADDING = 8
export const CATEGORY_HERO_Y_TOTAL_PADDING = 8
export const CATEGORY_HERO_CONTAINER_TOTAL_PADDING = 8

// A new category has room for this many heroes and the add button.
export const CATEGORY_HERO_INITIAL_COUNT = 3

export const CATEGORY_SPACING = 96

// The category card's header (h-9), above its hero tray. A category's `height` is the tray's alone.
export const CATEGORY_HEADER_HEIGHT = 36

// How far around a category's hero area a dragged hero still counts as on the category. Dropped beyond it, the hero
// is removed. Above, the reach covers the card's 36px header plus the 12px edge margin; elsewhere, just that margin.
export const CATEGORY_HEADING_REACH = 48
export const CATEGORY_EDGE_REACH = 12

// The hero tray's border. It comes out of the tray's padding, so heroes keep their cells.
export const CATEGORY_TRAY_BORDER = 1

export const ORDER_FIRST_BUFFER = 1024
export const ORDER_LAST_BUFFER = 1024
export const ORDER_BUFFER = 1024

export const CATEGORY_NAME_MAX_CHARACTERS = 31
