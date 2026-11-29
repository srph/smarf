import React from 'react'
import { Link } from 'react-router'
import { LockClosedIcon } from '@heroicons/react/20/solid'
import { Avatar } from '~/src/components/avatar/avatar'
import { Icon } from '~/src/components/icon/icon'
import { TimeAgo } from '~/src/components/time-ago/time-ago'
import { displayName } from '~/src/lib/auth/user'
import avatar from '~/src/assets/images/avatar.png'
import { useAdminBoardsQuery } from './queries/use-admin-boards-query'
import { AdminSection } from './admin-section'

/**
 * Everyone's newest boards: who made them, their size, and when. A public board links to itself; a private one only
 * opens for its owner, so it gets a lock instead.
 */
const AdminBoardList = () => {
  const {
    data: boards,
    status: boardsStatus,
    refetch: refetchBoards,
    isFetching: isBoardsFetching
  } = useAdminBoardsQuery()

  return (
    <AdminSection
      title="Recent Boards"
      status={boardsStatus}
      errorMessage="Couldn't load the boards. Check your connection and try again."
      onRetry={() => refetchBoards()}
      isRetrying={isBoardsFetching}
      isEmpty={!boards?.length}
      emptyMessage="No boards yet.">
      {boards?.map((board) => (
        <li key={board.id} className="flex items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-1.5 text-sm font-bold">
              {board.is_public ? (
                <Link
                  to={`/b/${board.slug}`}
                  className="truncate rounded-md transition-colors duration-200 hover:text-primary-300 focus-visible:ring-focus">
                  {board.name}
                </Link>
              ) : (
                <>
                  <span className="truncate">{board.name}</span>
                  <span title="Private" className="shrink-0 text-zinc-500">
                    <Icon icon={LockClosedIcon} size={14} />
                  </span>
                </>
              )}
            </h3>

            <span className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
              <Avatar src={board.owner.avatar || avatar} size="sm" />
              <span className="truncate">{displayName(board.owner)}</span>
            </span>
          </div>

          <div className="shrink-0 text-right text-xs text-zinc-400">
            <span className="block">
              {board.categories_count} {board.categories_count === 1 ? 'category' : 'categories'} · {board.heroes_count}{' '}
              {board.heroes_count === 1 ? 'hero' : 'heroes'}
            </span>
            <TimeAgo time={board.created_at} />
          </div>
        </li>
      ))}
    </AdminSection>
  )
}

export { AdminBoardList }
