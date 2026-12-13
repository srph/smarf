import { type CategoryColor } from '~/src/types/api'
import { START_GAP, type Start, byName, heroesWide, startCategory, startCategoryBottom } from './start'

// Deathy's tiers from deadlockmeta.com, updated 11/13/2026, in the site's order. Every hero has a tier. Update by
// hand each patch.
const S_PLUS_TIER = ['Baba', 'Ivy', 'Lady Geist', 'Mina', 'Paradox', 'Pocket', 'Wraith']
const C_TIER = ['Mirage', 'Sinclair']
const TIERS = [
  [
    'S Tier',
    ['Abrams', 'Apollo', 'Billy', 'Celeste', 'Grey Talon', 'Haze', 'Holliday', 'Kelvin', 'Rem', 'Shiv', 'Violet']
  ],
  [
    'A Tier',
    [
      'Bebop',
      'Deadman Danny',
      'The Doorman',
      'Dynamo',
      'Graves',
      'Lash',
      'Mo & Krill',
      'Nurse Harrow',
      'Paige',
      'Seven',
      'Solomon',
      'Venator',
      'Viscous',
      'Vyper',
      'Warden',
      'Yamato'
    ]
  ],
  ['B Tier', ['Calico', 'Drifter', 'Infernus', 'McGinnis', 'Rat King', 'Silver', 'Victor', 'Vindicta']]
] as const

// Warm at the top, cooling on the way down, like Dota's. S+ is red; C, the bottom, has none.
const TIER_COLORS: Record<(typeof TIERS)[number][0], CategoryColor> = {
  'S Tier': 'orange',
  'A Tier': 'amber',
  'B Tier': 'emerald'
}

// S+ (seven a row) and C (five a row) share the top row, and S+ + gap + C is the width of the tiers below them
// (twelve a row).
const S_PLUS_WIDTH = heroesWide('deadlock', 7)
const C_WIDTH = heroesWide('deadlock', 5)
const ROW_WIDTH = S_PLUS_WIDTH + START_GAP + C_WIDTH

/** Deathy's tier list, S+ to C. */
const deadlockTierListStart: Start = {
  id: 'tier-list',
  game: 'deadlock',
  name: 'Tier List',
  description: 'Deathy’s tiers from deadlockmeta.com, S+ to C.',
  glow: 'Wraith',
  layout: (heroes) => {
    const sPlus = startCategory('deadlock', 'S+ Tier', byName(heroes, S_PLUS_TIER), {
      width: S_PLUS_WIDTH,
      x: 0,
      y: 0,
      color: 'red'
    })
    // C stays grey: the bottom of the list.
    const c = startCategory('deadlock', 'C Tier', byName(heroes, C_TIER), {
      width: C_WIDTH,
      x: S_PLUS_WIDTH + START_GAP,
      y: 0
    })

    let y = Math.max(startCategoryBottom(sPlus), startCategoryBottom(c)) + START_GAP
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

    return [sPlus, c, ...tiers]
  }
}

/** Every hero name the tier list places, for the test that checks they all exist. */
const DEADLOCK_TIER_LIST_NAMES = [...S_PLUS_TIER, ...C_TIER, ...TIERS.flatMap(([, names]) => names)]

export { DEADLOCK_TIER_LIST_NAMES, deadlockTierListStart }
