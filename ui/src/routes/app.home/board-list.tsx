import React from 'react'
import { cn } from 'cn'
import { useSearchParams } from 'react-router'
import { GAMES, GAME_ORDER } from '~/src/lib/board/games'
import { type BoardSummary, type Game } from '~/src/types/api'
import { BoardListItem } from './board-list-item'

interface Props {
  title: string
  boards: BoardSummary[]
}

type Tab = Game | 'all'

const TABS: { tab: Tab; label: string }[] = [
  { tab: 'all', label: 'All' },
  ...GAME_ORDER.map((game) => ({ tab: game, label: GAMES[game].name }))
]

/** The tab in the link (?game=deadlock), so Back and a refresh keep it; All when there's none or it's unknown. */
const readTab = (value: string | null): Tab => TABS.find(({ tab }) => tab === value)?.tab ?? 'all'

/** The boards, with a tab per game. All tags each row with its game; a game's tab doesn't need to. */
const BoardList: React.FC<Props> = ({ title, boards }) => {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = readTab(searchParams.get('game'))

  const count = (value: Tab) =>
    value === 'all' ? boards.length : boards.filter((board) => board.game === value).length
  const shown = tab === 'all' ? boards : boards.filter((board) => board.game === tab)

  const choose = (next: Tab) =>
    setSearchParams(
      (params) => {
        if (next === 'all') params.delete('game')
        else params.set('game', next)
        return params
      },
      { replace: true }
    )

  return (
    <div className="mx-auto w-120 pb-12">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h5 className="text-xs font-bold text-zinc-300">{title}</h5>

        <fieldset className="inline-flex gap-0.5 rounded-lg bg-white/5 p-0.5 inset-ring inset-ring-white/6">
          <legend className="sr-only">Show boards for</legend>
          {TABS.map(({ tab: value, label }) => {
            const pressed = value === tab
            return (
              <button
                key={value}
                type="button"
                aria-pressed={pressed}
                onClick={() => choose(value)}
                className={cn(
                  'inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors duration-150 focus-visible:ring-focus',
                  pressed
                    ? 'bg-primary-500/22 text-primary-200 inset-ring inset-ring-primary-400/40'
                    : 'text-zinc-400 hover:text-zinc-200'
                )}>
                {/* The space reads "Deadlock 1"; the flex gap does the spacing. */}
                {label} <span className={pressed ? 'text-primary-300' : 'text-zinc-500'}>{count(value)}</span>
              </button>
            )
          })}
        </fieldset>
      </div>

      {/* Keyed by tab: switching shows the new list at once, rather than sliding the rows both lists share. */}
      <div key={tab}>
        {shown.map((board) => (
          <BoardListItem key={board.id} board={board} showGame={tab === 'all'} />
        ))}

        {!shown.length && tab !== 'all' && (
          <p className="rounded-xl border border-dashed border-zinc-700 p-4 text-center text-sm text-zinc-400">
            No {GAMES[tab].name} boards yet.
          </p>
        )}
      </div>
    </div>
  )
}

export { BoardList }
