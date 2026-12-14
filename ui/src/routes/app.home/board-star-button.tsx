import React from 'react'
import { cn } from 'cn'
import { useFavoriteBoardMutation } from '~/src/queries/use-favorite-board-mutation'
import { FavoriteIcon } from '~/src/components/favorite-icon/favorite-icon'
import { PlainButton } from '~/src/components/plain-button/plain-button'
import { type BoardSummary } from '~/src/types/api'

interface Props {
  board: BoardSummary
  className?: string
}

/** The star on a board's row or card: a glass disc, so it reads on top of the art. */
const BoardStarButton: React.FC<Props> = ({ board, className }) => {
  const { mutate: favoriteBoard } = useFavoriteBoardMutation(board.slug)

  return (
    <PlainButton
      type="button"
      title={board.is_favorite ? 'Unfavorite board' : 'Favorite board'}
      onClick={() => favoriteBoard({ is_favorite: !board.is_favorite })}
      className={cn('group/star relative focus-visible:outline-none', className)}>
      {/* The ring hugs the disc, so it stays inside the row. */}
      <span className="block rounded-full bg-zinc-900/50 p-1.5 text-white/80 inset-ring inset-ring-white/12 backdrop-blur-sm group-focus-visible/star:ring-focus">
        <FavoriteIcon value={board.is_favorite} size={20} />
      </span>
    </PlainButton>
  )
}

export { BoardStarButton }
