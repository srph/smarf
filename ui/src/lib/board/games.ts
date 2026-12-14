import { type Game } from '~/src/types/api'
import dotaArt from '~/src/assets/images/games/dota.jpg'
import deadlockArt from '~/src/assets/images/games/deadlock.jpg'
import dotaMark from '~/src/assets/images/games/dota-mark.webp'
import deadlockMark from '~/src/assets/images/games/deadlock-mark.webp'

/** The key art's size; `faces` are points on it. */
const ART_SIZE = { width: 1200, height: 388 }

interface GameInfo {
  name: string
  /** New Board's line under the name. */
  blurb: string
  /** Steam's library key art (library_hero.jpg), our own copy: Steam swaps it each season. */
  art: string
  /** Where the art's crop sits: the faces. */
  artPosition: string
  /** Heroes' faces on the art, in pixels; each board's art centers on one. */
  faces: [x: number, y: number][]
  /** The game's logo, shown small beside its name. */
  mark: string
  /** Marked New on New Board. */
  isNew: boolean
}

/** Each game's name and look, in New Board's order. */
const GAMES: Record<Game, GameInfo> = {
  dota: {
    name: 'Dota 2',
    blurb: 'The in-game grid you know.',
    art: dotaArt,
    artPosition: '50% 20%',
    faces: [
      [660, 110],
      [520, 120],
      [240, 160],
      [830, 160],
      [975, 200],
      [1090, 270]
    ],
    mark: dotaMark,
    isNew: false
  },
  deadlock: {
    name: 'Deadlock',
    blurb: 'Valve’s new 6v6 MOBA Shooter',
    art: deadlockArt,
    artPosition: '50% 0%',
    faces: [
      [500, 120],
      [700, 115],
      [300, 110],
      [105, 125],
      [1100, 130],
      [900, 130]
    ],
    mark: deadlockMark,
    isNew: true
  }
}

const GAME_ORDER = Object.keys(GAMES) as Game[]

export { ART_SIZE, GAMES, GAME_ORDER }
