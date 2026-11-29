import React from 'react'
import { Navigate } from 'react-router'
import { Container } from '~/src/components/container/container'
import { PageTitle } from '~/src/components/page-title/page-title'
import { useAuthUser } from '~/src/contexts/auth-user/auth-user-provider'
import { AdminBoardList } from './admin-board-list'
import { AdminUserList } from './admin-user-list'

/** The newest users and everyone's newest boards, side by side. Anyone but the admin goes home. */
const AdminRoute = () => {
  const { user } = useAuthUser()

  if (!user?.is_admin) {
    return <Navigate to="/" replace />
  }

  return (
    <Container>
      <PageTitle title="Admin" />

      <div className="grid gap-8 pb-12 lg:grid-cols-2">
        <AdminUserList />
        <AdminBoardList />
      </div>
    </Container>
  )
}

export { AdminRoute }
