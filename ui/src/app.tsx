import React, { StrictMode, useState } from 'react'
import { MotionConfig } from 'motion/react'
import './index.css'

import { AuthUserProvider } from '~/src/contexts/auth-user/auth-user-provider'
import { QueryProvider } from '~/src/contexts/query/query-provider'

import { createBrowserRouter, Navigate, Outlet, type RouteObject } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { GuardedRoute } from '~/src/components/guarded-route/guarded-route'
import { AppRoute } from './routes/app/app-route'
import { HomeRoute } from './routes/app.home/home-route'
import { BoardsIdRoute } from './routes/app.boards.id/boards-id-route'
import { BoardsNewRoute } from './routes/app.boards.new/boards-new-route'
import { AboutRoute } from './routes/app.about/about-route'
import { AccountRoute } from './routes/app.account/account-route'
import { AdminRoute } from './routes/app.admin/admin-route'
import { AuthRoute } from './routes/auth/auth-route'
import { LoginRoute } from './routes/auth.login/login-route'
import { LoginDiscordRoute } from './routes/auth.login.discord/login-discord-route'
import { LogoutRoute } from './routes/logout/logout-route'

// Providers that use router hooks (useNavigate, useLocation) have to render inside the router.
const Root = () => {
  return (
    <AuthUserProvider>
      <Outlet />
    </AuthUserProvider>
  )
}

const routes: RouteObject[] = [
  {
    element: <Root />,
    children: [
      {
        path: '/',
        element: (
          <GuardedRoute type="auth">
            <AppRoute />
          </GuardedRoute>
        ),
        children: [
          { index: true, element: <HomeRoute /> },
          { path: '/account', element: <AccountRoute /> },
          { path: '/about', element: <AboutRoute /> },
          // The admin only (AdminRoute sends anyone else home).
          { path: '/admin', element: <AdminRoute /> },
          // A board that isn't saved yet: choosing a start creates it
          { path: '/b/new', element: <BoardsNewRoute /> }
        ]
      },
      {
        // Not guarded: a public board opens for anyone with its link, signed out too. A board that isn't theirs (or
        // that's private) sends a signed-out visitor to log in (BoardProvider).
        element: <AppRoute />,
        children: [{ path: '/b/:boardSlug', element: <BoardsIdRoute /> }]
      },
      {
        element: <AuthRoute />,
        children: [
          {
            path: '/login',
            element: (
              <GuardedRoute type="guest">
                <LoginRoute />
              </GuardedRoute>
            )
          },
          {
            // Discord sends the visitor here after they sign in there.
            path: '/login/discord',
            element: (
              <GuardedRoute type="guest">
                <LoginDiscordRoute />
              </GuardedRoute>
            )
          }
        ]
      },
      // Sign-in is Discord-only; Discord creates the account.
      { path: '/register', element: <Navigate to="/login" replace /> },
      { path: '/logout', element: <LogoutRoute /> },
      { path: '*', element: <Navigate to="/" replace /> }
    ]
  }
]

const App = () => {
  // Created on mount (not at import) so it reads the current URL; tests render App at different URLs.
  const [router] = useState(() => createBrowserRouter(routes))

  // StrictMode lives here (not in index.tsx) so tests render under it too.
  // reducedMotion="user": with the OS's reduce-motion setting on, Motion skips moves (layout animations).
  return (
    <StrictMode>
      <MotionConfig reducedMotion="user">
        <QueryProvider>
          <RouterProvider router={router} />
        </QueryProvider>
      </MotionConfig>
    </StrictMode>
  )
}

export { App }
