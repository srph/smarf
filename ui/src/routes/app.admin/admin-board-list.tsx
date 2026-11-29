import React from 'react'
import { Link } from 'react-router'
import { LockClosedIcon } from '@heroicons/react/20/solid'
import { Avatar } from '~/src/components/avatar/avatar'
import { Icon } from '~/src/components/icon/icon'
import { displayName } from '~/src/lib/auth/user'
import avatar from '~/src/assets/images/avatar.png'
import { useAdminBoardsQuery } from './queries/use-admin-boards-query'
import { AdminDate } from './admin-date'
import { AdminSection } from './admin-section'
import { AdminTable } from './admin-table'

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
      <AdminTable.Root>
        <AdminTable.Header>
          <AdminTable.Row>
            <AdminTable.Head>Board</AdminTable.Head>
            <AdminTable.Head>Owner</AdminTable.Head>
            <AdminTable.Head align="right">Categories</AdminTable.Head>
            <AdminTable.Head align="right">Heroes</AdminTable.Head>
            <AdminTable.Head align="right">Created</AdminTable.Head>
          </AdminTable.Row>
        </AdminTable.Header>

        <AdminTable.Body>
          {boards?.map((board) => (
            <AdminTable.Row key={board.id}>
              <AdminTable.Cell>
                <div className="flex items-center gap-1.5 font-medium">
                  {board.is_public ? (
                    <Link
                      to={`/b/${board.slug}`}
                      className="block max-w-56 truncate rounded-md transition-colors duration-200 hover:text-primary-300 focus-visible:ring-focus">
                      {board.name}
                    </Link>
                  ) : (
                    <>
                      <span className="block max-w-56 truncate">{board.name}</span>
                      <span title="Private" className="shrink-0 text-zinc-500">
                        <Icon icon={LockClosedIcon} size={14} />
                      </span>
                    </>
                  )}
                </div>
              </AdminTable.Cell>
              <AdminTable.Cell className="text-zinc-400">
                <div className="flex items-center gap-2">
                  <Avatar src={board.owner.avatar || avatar} size="sm" />
                  <span className="block max-w-48 truncate">{displayName(board.owner)}</span>
                </div>
              </AdminTable.Cell>
              <AdminTable.Cell align="right">{board.categories_count}</AdminTable.Cell>
              <AdminTable.Cell align="right">{board.heroes_count}</AdminTable.Cell>
              <AdminTable.Cell align="right" className="text-zinc-400">
                <AdminDate time={board.created_at} />
              </AdminTable.Cell>
            </AdminTable.Row>
          ))}
        </AdminTable.Body>
      </AdminTable.Root>
    </AdminSection>
  )
}

export { AdminBoardList }
