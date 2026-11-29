import React from 'react'
import { Avatar } from '~/src/components/avatar/avatar'
import { displayName } from '~/src/lib/auth/user'
import avatar from '~/src/assets/images/avatar.png'
import { useAdminUsersQuery } from './queries/use-admin-users-query'
import { AdminDate } from './admin-date'
import { AdminSection } from './admin-section'
import { AdminTable } from './admin-table'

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
      <AdminTable.Root>
        <AdminTable.Header>
          <AdminTable.Row>
            <AdminTable.Head>User</AdminTable.Head>
            <AdminTable.Head>Email</AdminTable.Head>
            <AdminTable.Head align="right">Boards</AdminTable.Head>
            <AdminTable.Head align="right">Joined</AdminTable.Head>
          </AdminTable.Row>
        </AdminTable.Header>

        <AdminTable.Body>
          {users?.map((user) => (
            <AdminTable.Row key={user.id}>
              <AdminTable.Cell>
                <div className="flex items-center gap-3">
                  <Avatar src={user.avatar || avatar} size="sm" />
                  <span className="block max-w-56 truncate font-medium">{displayName(user)}</span>
                </div>
              </AdminTable.Cell>
              <AdminTable.Cell className="text-zinc-400">
                <span className="block max-w-56 truncate">{user.email ?? '—'}</span>
              </AdminTable.Cell>
              <AdminTable.Cell align="right">{user.boards_count}</AdminTable.Cell>
              <AdminTable.Cell align="right" className="text-zinc-400">
                <AdminDate time={user.created_at} />
              </AdminTable.Cell>
            </AdminTable.Row>
          ))}
        </AdminTable.Body>
      </AdminTable.Root>
    </AdminSection>
  )
}

export { AdminUserList }
