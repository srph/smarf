import { type Game } from '~/src/types/api'
import dotaArt from '~/src/assets/images/games/dota.jpg'
import deadlockArt from '~/src/assets/images/games/deadlock.jpg'

interface GameInfo {
  name: string
  /** New Board's line under the name. */
  blurb: string
  /** Steam's library key art (library_hero.jpg), our own copy: Steam swaps it each season. */
  art: string
  /** Where the art's crop sits: the faces. */
  artPosition: string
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
    isNew: false
  },
  deadlock: {
    name: 'Deadlock',
    blurb: 'Valve’s new 6v6 MOBA Shooter',
    art: deadlockArt,
    artPosition: '50% 0%',
    isNew: true
  }
}

const GAME_ORDER = Object.keys(GAMES) as Game[]

export { GAMES, GAME_ORDER }
