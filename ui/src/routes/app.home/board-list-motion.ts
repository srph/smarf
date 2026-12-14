/** The board list's motion: one ease for every slide, fold, and fade, so they move as one. */
const FOLD_EASE = [0.2, 0.8, 0.3, 1] as const

// A row's box, in pixels, for animating it open and shut: BoardListItem's h-18 and mb-3.
const ROW_HEIGHT = 72
const ROW_GAP = 12

// How long the list holds still after a star, so it plays where it was clicked:
// FavoriteIcon's pop and burst (0.06s delay + 0.6s) when starring; just the star emptying when unstarring.
const STAR_HOLD_MS = 680
const UNSTAR_HOLD_MS = 240

export { FOLD_EASE, ROW_GAP, ROW_HEIGHT, STAR_HOLD_MS, UNSTAR_HOLD_MS }
