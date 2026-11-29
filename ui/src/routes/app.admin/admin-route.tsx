import React from 'react'
import { Navigate } from 'react-router'
import { PageTitle } from '~/src/components/page-title/page-title'
import { TooltipProvider } from '~/src/components/tooltip/tooltip'
import { useAuthUser } from '~/src/contexts/auth-user/auth-user-provider'
import { AdminBoardList } from './admin-board-list'
import { AdminUserList } from './admin-user-list'

/** The newest users over everyone's newest boards, in one narrow column. Anyone but the admin goes home. */
const AdminRoute = () => {
  const { user } = useAuthUser()

  if (!user?.is_admin) {
    return <Navigate to="/" replace />
  }

  return (
    // One provider: moving between dates shows each tooltip without the delay.
    <TooltipProvider delay={200}>
      <PageTitle title="Admin" />

      <div className="mx-auto flex max-w-200 flex-col gap-12 px-4 pb-12">
        <AdminUserList />
        <AdminBoardList />
      </div>
    </TooltipProvider>
  )
}

export { AdminRoute }
