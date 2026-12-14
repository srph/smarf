import React from 'react'
import { cn } from 'cn'
import { ART_SIZE, GAMES } from '~/src/lib/board/games'
import { type BoardSummary } from '~/src/types/api'

interface Props {
  board: BoardSummary
  /** Which of the game's faces to center on; it wraps around the game's list. */
  face: number
  /** The box the art fills, in pixels. */
  width: number
  height: number
  /** How far past covering the box to zoom in, so a face fills more of it. */
  zoom?: number
  /** Where in the box the face should sit; the art's edges may stop it short. Defaults to the middle. */
  focusX?: number
  focusY?: number
  className?: string
  /** For the image itself, e.g. a zoom on the parent's hover. */
  imageClassName?: string
}

/**
 * The board's game key art, cropped to a box with one hero's face in view.
 * Each board gets its own face (see `faceOrder`), so a list of one game's boards doesn't repeat the same crop.
 */
const BoardArt: React.FC<Props> = ({
  board,
  face,
  width,
  height,
  zoom = 1,
  focusX = width / 2,
  focusY = height / 2,
  className,
  imageClassName
}) => {
  const game = GAMES[board.game]
  const [faceX, faceY] = game.faces[face % game.faces.length]

  // Cover the box, zoom in, then slide the art so the face lands on the focus point without showing an edge.
  const artHeight = Math.max(height, (width * ART_SIZE.height) / ART_SIZE.width) * zoom
  const artWidth = (artHeight * ART_SIZE.width) / ART_SIZE.height
  const scale = artHeight / ART_SIZE.height
  const left = Math.min(0, Math.max(width - artWidth, focusX - faceX * scale))
  const top = Math.min(0, Math.max(height - artHeight, focusY - faceY * scale))

  return (
    <span aria-hidden="true" className={cn('pointer-events-none absolute overflow-hidden', className)}>
      <img
        src={game.art}
        alt=""
        draggable={false}
        className={cn('absolute max-w-none transition-transform duration-700 ease-morph', imageClassName)}
        // Hover zooms about the box's middle, not the art's.
        style={{
          width: artWidth,
          height: artHeight,
          left,
          top,
          transformOrigin: `${width / 2 - left}px ${height / 2 - top}px`
        }}
      />
    </span>
  )
}

export { BoardArt }
