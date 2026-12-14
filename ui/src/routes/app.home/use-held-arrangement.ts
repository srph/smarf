import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { type BoardSummary, type Slug } from '~/src/types/api'
import { STAR_HOLD_MS, UNSTAR_HOLD_MS } from './board-list-motion'

/** Which board the card holds, and the order of the rest. */
interface Arrangement {
  featured: Slug | null
  list: Slug[]
  favorites: Slug[]
}

/**
 * The card holds the favorite starred first; later favorites lead the list instead.
 * `boards` comes sorted by favoritesFirst (latest favorite on top), so the first-starred favorite is the last one.
 */
const arrange = (boards: BoardSummary[]): Arrangement => {
  const featured = boards.findLast((board) => board.is_favorite)?.slug ?? null
  return {
    featured,
    list: boards.filter((board) => board.slug !== featured).map((board) => board.slug),
    favorites: boards.filter((board) => board.is_favorite).map((board) => board.slug)
  }
}

// Every board's slug, in a fixed order: equal when the same boards are shown, wherever they sit.
const boardSet = ({ featured, list }: Arrangement) => (featured ? [featured, ...list] : list).toSorted().join()

/**
 * Arranges the boards into the card and the list, but after a star holds the old arrangement for a moment,
 * so the star's pop plays where it was clicked before anything moves. The boards' own data shows right away.
 * Boards added or removed rearrange at once; there's no star to wait for.
 */
const useHeldArrangement = (boards: BoardSummary[]) => {
  const next = arrange(boards)
  const nextKey = JSON.stringify(next)

  const [held, setHeld] = useState(next)
  const heldKey = JSON.stringify(held)

  const isReducedMotion = useReducedMotion()

  if (boardSet(held) !== boardSet(next)) setHeld(next)

  useEffect(() => {
    if (nextKey === heldKey) return
    const arrangement: Arrangement = JSON.parse(nextKey)
    const previous: Arrangement = JSON.parse(heldKey)
    const isStarred = arrangement.favorites.some((slug) => !previous.favorites.includes(slug))
    const timer = setTimeout(
      () => setHeld(arrangement),
      isReducedMotion ? 0 : isStarred ? STAR_HOLD_MS : UNSTAR_HOLD_MS
    )
    return () => clearTimeout(timer)
  }, [nextKey, heldKey, isReducedMotion])

  const bySlug = new Map(boards.map((board) => [board.slug, board]))

  return {
    featured: held.featured ? bySlug.get(held.featured) : undefined,
    list: held.list.flatMap((slug) => bySlug.get(slug) ?? [])
  }
}

export { useHeldArrangement }
