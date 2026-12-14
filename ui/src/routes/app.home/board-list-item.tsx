import React, { useState } from 'react'
import { motion } from 'motion/react'
import { cn } from 'cn'
import { Link } from 'react-router'
import { type BoardSummary } from '~/src/types/api'
import { BoardArt } from './board-art'
import { BoardMeta } from './board-meta'
import { BoardStarButton } from './board-star-button'
import { FOLD_EASE, ROW_GAP, ROW_HEIGHT } from './board-list-motion'

// The art box on the row's right, in pixels: w-75 by h-18.
const ART_WIDTH = 300
const ART_HEIGHT = 72

// A re-sort slides rows to their new places (layout="position").
const moveTransition = { duration: 0.3, ease: FOLD_EASE } as const

interface Props {
  board: BoardSummary
  /** Which hero's face the art centers on. */
  face: number
}

/**
 * A board in the list: its name and details, its game's art fading in from the right, and its star.
 * Joining or leaving the list (to or from the card on top), it opens or folds shut, so the rows around it slide.
 */
const BoardListItem: React.FC<Props> = ({ board, face }) => {
  // The row whose star was just toggled slides past the others; keep it on top of them until it lands.
  const [isMoving, setIsMoving] = useState(false)

  const [previousIsFavorite, setPreviousIsFavorite] = useState(board.is_favorite)

  if (board.is_favorite !== previousIsFavorite) {
    setPreviousIsFavorite(board.is_favorite)
    setIsMoving(true)
  }

  return (
    <motion.div
      layout="position"
      transition={{ layout: moveTransition }}
      // Opening: room first, then the row fades in. Folding: the row fades out, then its room closes.
      initial={{ opacity: 0, height: 0, marginBottom: 0 }}
      animate={{
        opacity: 1,
        height: ROW_HEIGHT,
        marginBottom: ROW_GAP,
        transition: {
          height: { delay: 0.19, duration: 0.29, ease: FOLD_EASE },
          marginBottom: { delay: 0.19, duration: 0.29, ease: FOLD_EASE },
          opacity: { delay: 0.48, duration: 0.16 }
        }
      }}
      exit={{
        opacity: 0,
        height: 0,
        marginBottom: 0,
        transition: {
          opacity: { duration: 0.19 },
          height: { delay: 0.19, duration: 0.29, ease: FOLD_EASE },
          marginBottom: { delay: 0.19, duration: 0.29, ease: FOLD_EASE }
        }
      }}
      onLayoutAnimationComplete={() => setIsMoving(false)}
      className={cn(
        // Focusing the link rings the whole row, star included; the star rings itself.
        'group/row relative mb-3 flex h-18 items-center overflow-hidden rounded-xl bg-zinc-700 ring-2 ring-transparent transition-shadow duration-200 hover:ring-primary-500 has-[a:focus-visible]:ring-focus',
        isMoving && 'z-(--z-board-list-moving-item)'
      )}>
      <BoardArt
        board={board}
        face={face}
        width={ART_WIDTH}
        height={ART_HEIGHT}
        zoom={2.6}
        focusX={190}
        className="top-0 right-0 h-18 w-75 mask-l-from-45%"
        imageClassName="group-hover/row:scale-108"
      />

      <Link
        to={`/b/${board.slug}`}
        className="relative flex min-w-0 flex-1 flex-col items-start justify-center gap-1 self-stretch pl-5 focus-visible:outline-none">
        <h3 className="w-full truncate text-base font-semibold">{board.name}</h3>
        <BoardMeta board={board} className="text-zinc-400" labelClassName="text-zinc-300" />
      </Link>

      <BoardStarButton board={board} className="py-2 pr-4 pl-2" />
    </motion.div>
  )
}

export { BoardListItem }
