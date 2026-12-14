import React from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { type BoardSummary } from '~/src/types/api'
import { BoardListItem } from './board-list-item'
import { FeaturedBoard } from './featured-board'
import { FOLD_EASE } from './board-list-motion'
import { useHeldArrangement } from './use-held-arrangement'

// Both appear the same way: from just below and a touch small.
const hidden = { opacity: 0, y: 8, scale: 0.98 }
const shown = { opacity: 1, y: 0, scale: 1 }

/**
 * Each board's face on its game's art: its place among that game's boards, oldest first.
 * Boards made one after another get different heroes, and a board keeps its hero wherever it sits.
 */
const faceOrder = (boards: BoardSummary[]) => {
  const counts = new Map<string, number>()
  return new Map(
    boards
      .toSorted((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
      .map((board) => {
        const face = counts.get(board.game) ?? 0
        counts.set(board.game, face + 1)
        return [board.slug, face]
      })
  )
}

interface Props {
  title: string
  boards: BoardSummary[]
}

/**
 * The card for the first favorite, then every other board. The card and the list move separately:
 * a board starred into the card folds out of the list while the card fades in, and back the other way.
 * With no favorite, there's no card.
 */
const BoardList: React.FC<Props> = ({ title, boards }) => {
  const { featured, list } = useHeldArrangement(boards)
  const faces = faceOrder(boards)

  return (
    <div className="mx-auto w-180 pb-12">
      <AnimatePresence initial={false}>
        {featured ? (
          // Opens in step with the row folding out of the list, so the rows slide down by the difference.
          // -mx-1 px-1: room for the card's ring, which overflow-hidden would clip.
          <motion.section
            key="featured"
            aria-label="Your favorite"
            initial={{ height: 0 }}
            animate={{ height: 'auto', transition: { delay: 0.19, duration: 0.29, ease: FOLD_EASE } }}
            exit={{ height: 0, transition: { delay: 0.19, duration: 0.29, ease: FOLD_EASE } }}
            className="-mx-1 overflow-hidden px-1">
            {/* Fades in once there's room for it; fades out before the room closes. */}
            <motion.div
              initial={hidden}
              animate={{ ...shown, transition: { delay: 0.46, duration: 0.3, ease: FOLD_EASE } }}
              exit={{ opacity: 0, transition: { duration: 0.19 } }}
              className="pb-8">
              <h5 className="mb-4 text-xs font-bold text-zinc-300">Your favorite</h5>

              {/* Another favorite taking the card: the old one fades out on top of the new one fading in. */}
              <div className="relative">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={featured.slug}
                    initial={hidden}
                    animate={{ ...shown, transition: { delay: 0.2, duration: 0.42, ease: FOLD_EASE } }}
                    exit={{ opacity: 0, transition: { delay: 0.12, duration: 0.26 } }}>
                    <FeaturedBoard board={featured} face={faces.get(featured.slug) ?? 0} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      {list.length ? <h5 className="mb-4 text-xs font-bold text-zinc-300">{title}</h5> : null}

      <AnimatePresence initial={false}>
        {list.map((board) => (
          <BoardListItem key={board.id} board={board} face={faces.get(board.slug) ?? 0} />
        ))}
      </AnimatePresence>
    </div>
  )
}

export { BoardList }
