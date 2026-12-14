import React from 'react'
import { cn } from 'cn'

// Each row fainter than the one above, so the list trails off instead of ending at a hard edge.
const rows = [
  { title: 'w-48', opacity: '' },
  { title: 'w-36', opacity: 'opacity-60' },
  { title: 'w-56', opacity: 'opacity-30' }
]

interface Props {
  title: string
}

/** Placeholder for BoardList while the boards load: the real heading, then the same row sizes as grey bars. */
const BoardListSkeleton: React.FC<Props> = ({ title }) => {
  return (
    <div className="mx-auto w-180">
      {/* The heading doesn't depend on the boards, so it shows for real: same element and classes as BoardList's */}
      <h5 className="mb-4 text-xs font-bold text-zinc-300">{title}</h5>

      <output className="block motion-safe:animate-pulse">
        <span className="sr-only">Loading your boards…</span>

        {rows.map((row, i) => (
          // Same box as BoardListItem: h-18 with mb-3, the name over its details from pl-5, then the star's disc.
          <div
            key={i}
            className={cn('mb-3 flex h-18 items-center rounded-xl bg-zinc-800', row.opacity)}
            aria-hidden="true">
            <div className="flex flex-1 flex-col gap-2.5 pl-5">
              <div className={cn('h-3 rounded-sm bg-zinc-700', row.title)} />
              <div className="h-2 w-28 rounded-sm bg-zinc-700" />
            </div>
            <div className="py-2 pr-4 pl-2">
              <div className="size-8 rounded-full bg-zinc-700" />
            </div>
          </div>
        ))}
      </output>
    </div>
  )
}

export { BoardListSkeleton }
