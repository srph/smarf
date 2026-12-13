import { type Start, heroesWide, startCategory } from './start'

/** Every Deadlock hero in one category, A to Z: Deadlock has no attributes to group them by. */
const deadlockDefaultStart: Start = {
  id: 'default',
  game: 'deadlock',
  name: 'Default',
  description: 'Every hero, A to Z.',
  glow: 'Abrams',
  // Fifteen a row: the 44 heroes and the add button fill three rows.
  layout: (heroes) => [
    startCategory('deadlock', 'All Heroes', heroes, { width: heroesWide('deadlock', 15), x: 0, y: 0 })
  ]
}

export { deadlockDefaultStart }
