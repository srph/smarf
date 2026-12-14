import React from 'react'
import { Link } from 'react-router'
import { type BoardSummary } from '~/src/types/api'
import { BoardArt } from './board-art'
import { BoardMeta } from './board-meta'
import { BoardStarButton } from './board-star-button'

// The card's size in pixels, for cropping the art: w-180 by h-65.
const CARD_WIDTH = 720
const CARD_HEIGHT = 260

interface Props {
  board: BoardSummary
  /** Which hero's face the art centers on. */
  face: number
}

/** The favorite on top of the board list: a big card of the game's art, with the board's name over it. */
const FeaturedBoard: React.FC<Props> = ({ board, face }) => {
  return (
    <div className="group/card relative h-65 overflow-hidden rounded-xl bg-zinc-800 ring-2 ring-transparent transition-shadow duration-200 hover:ring-primary-500 has-[a:focus-visible]:ring-focus">
      <BoardArt
        board={board}
        face={face}
        width={CARD_WIDTH}
        height={CARD_HEIGHT}
        zoom={1.5}
        focusY={100}
        className="inset-0"
        imageClassName="group-hover/card:scale-104"
      />

      <Link
        to={`/b/${board.slug}`}
        className="absolute inset-0 flex items-end justify-between bg-linear-to-t from-zinc-950/90 via-zinc-950/40 via-45% to-transparent to-70% p-6 focus-visible:outline-none">
        <span className="flex flex-col items-start gap-2">
          <h3 className="text-3xl leading-tight font-bold tracking-tight">{board.name}</h3>
          <BoardMeta board={board} className="text-zinc-200 text-shadow-black/70 text-shadow-md" />
        </span>

        {/* Looks like a button; the whole card is the link. */}
        <span className="flex h-10 items-center rounded-lg bg-primary-600 px-4 font-semibold inset-shadow-xs inset-shadow-white/20 transition-colors group-hover/card:bg-primary-500">
          Open board
        </span>
      </Link>

      <BoardStarButton board={board} className="absolute top-2 right-2 p-1" />
    </div>
  )
}

export { FeaturedBoard }
