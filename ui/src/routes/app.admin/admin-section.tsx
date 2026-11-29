import React from 'react'
import { ErrorState } from '~/src/components/error-state/error-state'
import { PageSpinner } from '~/src/components/page-spinner/page-spinner'

interface Props {
  title: string
  /** The query's status: a spinner while pending, Try again on an error. */
  status: 'pending' | 'error' | 'success'
  errorMessage: string
  onRetry: () => void
  isRetrying: boolean
  isEmpty: boolean
  emptyMessage: string
}

/** One of the admin page's lists: a heading over a surface of divided rows (`children`, once loaded). */
const AdminSection: React.FC<React.PropsWithChildren<Props>> = ({
  title,
  status,
  errorMessage,
  onRetry,
  isRetrying,
  isEmpty,
  emptyMessage,
  children
}) => {
  return (
    <section aria-label={title}>
      <h2 className="mb-4 text-xs font-bold text-zinc-300">{title}</h2>

      <div className="rounded-xl bg-zinc-800">
        {status === 'pending' ? (
          <PageSpinner />
        ) : status === 'error' ? (
          <ErrorState className="py-12" message={errorMessage} onRetry={onRetry} isRetrying={isRetrying} />
        ) : isEmpty ? (
          <p className="p-12 text-center text-sm text-zinc-400">{emptyMessage}</p>
        ) : (
          <ul className="divide-y divide-zinc-700">{children}</ul>
        )}
      </div>
    </section>
  )
}

export { AdminSection }
