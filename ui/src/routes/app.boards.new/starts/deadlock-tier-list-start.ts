import { type CategoryColor } from '~/src/types/api'
import { START_GAP, type Start, byName, heroesWide, startCategory, startCategoryBottom } from './start'

// From the Deadlock boards exploration (.kier/explore/0010-deadlock-boards.html). Swap in a sourced list, like
// Dota's, and update it by hand each patch.
const S_TIER = ['Haze', 'Seven']
const F_TIER = ['Mo & Krill', 'Vyper']
const TIERS = [
  ['A Tier', ['Abrams', 'Infernus', 'Lady Geist', 'Wraith', 'Mirage']],
  ['B Tier', ['Bebop', 'Dynamo', 'Kelvin', 'Lash', 'McGinnis', 'Paradox', 'Pocket', 'Shiv']],
  ['C Tier', ['Grey Talon', 'Ivy', 'Vindicta', 'Warden', 'Yamato']],
  ['D Tier', ['Viscous', 'Calico', 'Holliday']]
] as const

// Warm at the top, cooling on the way down, like Dota's. S is red; F has none.
const TIER_COLORS: Record<(typeof TIERS)[number][0], CategoryColor> = {
  'A Tier': 'orange',
  'B Tier': 'amber',
  'C Tier': 'emerald',
  'D Tier': 'blue'
}

// S and F (six a row each) share the top row, and S + gap + F is the width of the tiers below them (twelve a row).
const TOP_WIDTH = heroesWide('deadlock', 6)
const ROW_WIDTH = TOP_WIDTH * 2 + START_GAP

/** A tier list to start from, ranked S to F. */
const deadlockTierListStart: Start = {
  id: 'tier-list',
  game: 'deadlock',
  name: 'Tier List',
  description: 'Community tiers, S to F.',
  glow: 'Seven',
  layout: (heroes) => {
    const s = startCategory('deadlock', 'S Tier', byName(heroes, S_TIER), {
      width: TOP_WIDTH,
      x: 0,
      y: 0,
      color: 'red'
    })
    // F stays grey: the bottom of the list.
    const f = startCategory('deadlock', 'F Tier', byName(heroes, F_TIER), {
      width: TOP_WIDTH,
      x: TOP_WIDTH + START_GAP,
      y: 0
    })

    let y = Math.max(startCategoryBottom(s), startCategoryBottom(f)) + START_GAP
    const tiers = TIERS.map(([name, names]) => {
      const tier = startCategory('deadlock', name, byName(heroes, names), {
        width: ROW_WIDTH,
        x: 0,
        y,
        color: TIER_COLORS[name]
      })
      y = startCategoryBottom(tier) + START_GAP
      return tier
    })

    return [s, f, ...tiers]
  }
}

/** Every hero name the tier list places, for the test that checks they all exist. */
const DEADLOCK_TIER_LIST_NAMES = [...S_TIER, ...F_TIER, ...TIERS.flatMap(([, names]) => names)]

export { DEADLOCK_TIER_LIST_NAMES, deadlockTierListStart }
