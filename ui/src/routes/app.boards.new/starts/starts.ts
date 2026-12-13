import { type Game } from '~/src/types/api'
import { deadlockBlankSlateStart } from './deadlock-blank-slate-start'
import { deadlockDefaultStart } from './deadlock-default-start'
import { deadlockTierListStart } from './deadlock-tier-list-start'
import { dotaBlankSlateStart } from './dota-blank-slate-start'
import { dotaDefaultStart } from './dota-default-start'
import { dotaTierListStart } from './dota-tier-list-start'
import { type Start } from './start'

/** The starts a new board offers for each game, in the tray's order. */
const STARTS: Record<Game, Start[]> = {
  dota: [dotaDefaultStart, dotaTierListStart, dotaBlankSlateStart],
  deadlock: [deadlockDefaultStart, deadlockTierListStart, deadlockBlankSlateStart]
}

export { STARTS }
