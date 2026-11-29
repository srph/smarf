import React from 'react'
import { Avatar } from '~/src/components/avatar/avatar'
import { TimeAgo } from '~/src/components/time-ago/time-ago'
import { displayName } from '~/src/lib/auth/user'
import avatar from '~/src/assets/images/avatar.png'
import { useAdminUsersQuery } from './queries/use-admin-users-query'
import { AdminSection } from './admin-section'

/** The newest users: who they are, how many boards they have, and when they joined. */
const AdminUserList = () => {
  const { data: users, status: usersStatus, refetch: refetchUsers, isFetching: isUsersFetching } = useAdminUsersQuery()

  return (
    <AdminSection
      title="Recent Users"
      status={usersStatus}
      errorMessage="Couldn't load the users. Check your connection and try again."
      onRetry={() => refetchUsers()}
      isRetrying={isUsersFetching}
      isEmpty={!users?.length}
      emptyMessage="No users yet.">
      {users?.map((user) => (
        <li key={user.id} className="flex items-center gap-3 px-4 py-3">
          <Avatar src={user.avatar || avatar} />

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-bold">{displayName(user)}</h3>
            <span className="block truncate text-xs text-zinc-400">{user.email ?? 'No email'}</span>
          </div>

          <div className="shrink-0 text-right text-xs text-zinc-400">
            <span className="block">
              {user.boards_count} {user.boards_count === 1 ? 'board' : 'boards'}
            </span>
            <TimeAgo time={user.created_at} />
          </div>
        </li>
      ))}
    </AdminSection>
  )
}

export { AdminUserList }
