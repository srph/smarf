import React from 'react'
import { cn } from 'cn'
import { GlobeAltIcon } from '@heroicons/react/20/solid'
import { Icon } from '~/src/components/icon/icon'
import { TimeAgo } from '~/src/components/time-ago/time-ago'
import { GAMES } from '~/src/lib/board/games'
import { type BoardSummary } from '~/src/types/api'

interface Props {
  board: BoardSummary
  /** The line's colour, which the time takes. */
  className?: string
  /** For the game and Public labels, e.g. brighter than the time. */
  labelClassName?: string
}

/** The line under a board's name: its game (the list mixes both), Public if it's shared, and when it last changed. */
const BoardMeta: React.FC<Props> = ({ board, className, labelClassName }) => {
  return (
    <span className={cn('flex items-center gap-3.5 text-xs whitespace-nowrap', className)}>
      <span className={cn('flex items-center gap-1.5 font-semibold', labelClassName)}>
        <img src={GAMES[board.game].mark} alt="" className="size-3.5 rounded-xs" />
        {GAMES[board.game].name}
      </span>

      {board.is_public ? (
        <span className={cn('flex items-center gap-1.5 font-semibold', labelClassName)}>
          <Icon icon={GlobeAltIcon} size={14} />
          Public
        </span>
      ) : null}

      <TimeAgo time={board.updated_at} compact />
    </span>
  )
}

export { BoardMeta }
