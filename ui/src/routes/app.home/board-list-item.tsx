import React, { useState } from 'react'
import { motion } from 'motion/react'
import { cn } from 'cn'
import { Link } from 'react-router'
import { useFavoriteBoardMutation } from '~/src/queries/use-favorite-board-mutation'
import { FavoriteIcon } from '~/src/components/favorite-icon/favorite-icon'
import { PlainButton } from '~/src/components/plain-button/plain-button'
import { TimeAgo } from '~/src/components/time-ago/time-ago'
import { GAMES } from '~/src/lib/board/games'
import { type BoardSummary } from '~/src/types/api'

// Starts after the star's pop has begun (FavoriteIcon), so the pop is seen before the row slides away.
const moveTransition = { duration: 0.3, ease: [0.2, 0.8, 0.3, 1], delay: 0.15 } as const

interface Props {
  board: BoardSummary
  /** Tag the row with its game: the list shows every game's boards. */
  showGame?: boolean
}

const BoardListItem: React.FC<Props> = ({ board, showGame = false }) => {
  const { mutate: favoriteBoard } = useFavoriteBoardMutation(board.slug)

  // The row whose star was just toggled slides past the others; keep it on top of them until it lands.
  const [isMoving, setIsMoving] = useState(false)

  const [previousIsFavorite, setPreviousIsFavorite] = useState(board.is_favorite)

  if (board.is_favorite !== previousIsFavorite) {
    setPreviousIsFavorite(board.is_favorite)
    setIsMoving(true)
  }

  return (
    // layout="position": when favoriting re-sorts the list, rows slide to their new places instead of jumping.
    <motion.div
      layout="position"
      transition={moveTransition}
      onLayoutAnimationComplete={() => setIsMoving(false)}
      className={cn(
        // Focusing the link rings the whole row, star included; the star rings itself.
        'relative flex items-center rounded-xl bg-zinc-700 ring-2 ring-transparent transition-shadow duration-200 not-last:mb-4 hover:ring-primary-500 has-[a:focus-visible]:ring-focus',
        isMoving && 'z-(--z-board-list-moving-item)'
      )}>
      <Link
        to={`/b/${board.slug}`}
        className="flex w-full items-center justify-between p-4 pr-0 focus-visible:outline-none">
        <h3 className="my-4.5 text-lg font-medium">{board.name}</h3>
        <span className="flex items-center gap-2 text-xs whitespace-nowrap text-zinc-400">
          {showGame && (
            <>
              <span className="rounded-md bg-white/7 px-1.5 py-0.5 text-2xs font-semibold tracking-wide text-zinc-300">
                {GAMES[board.game].name}
              </span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <TimeAgo time={board.updated_at} />
        </span>
      </Link>

      <PlainButton
        type="button"
        title={board.is_favorite ? 'Unfavorite board' : 'Favorite board'}
        onClick={() => favoriteBoard({ is_favorite: !board.is_favorite })}
        className="group/star focus-visible:outline-none">
        {/* The ring hugs the star, so it stays inside the row. */}
        <div className="p-3 text-zinc-400">
          <div className="rounded-lg p-1 focus-gap-zinc-700 group-focus-visible/star:ring-focus">
            <FavoriteIcon value={board.is_favorite} size={24} />
          </div>
        </div>
      </PlainButton>
    </motion.div>
  )
}

export { BoardListItem }
