import React, { useEffect, useRef, useState } from 'react'
import { cn } from 'cn'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion, type Transition } from 'motion/react'
import { Tooltip } from '@base-ui/react/tooltip'
import { ExclamationCircleIcon, GlobeAltIcon, LinkIcon, PencilIcon } from '@heroicons/react/20/solid'
import { Icon } from '~/src/components/icon/icon'
import { FavoriteIcon } from '~/src/components/favorite-icon/favorite-icon'
import { useFavoriteBoardMutation } from '~/src/queries/use-favorite-board-mutation'
import { useBoard } from './board-context'
import { useDuplicateBoardMutation } from './mutations/use-duplicate-board-mutation'
import { BoardToolbarAddCategoryButton } from './board-toolbar-add-category-button'
import { BoardToolbarDeletePanel } from './board-toolbar-delete-panel'
import { BoardToolbarMoreMenu } from './board-toolbar-more-menu'
import { BoardToolbarRenamePanel } from './board-toolbar-rename-panel'
import { BoardToolbarSharePanel } from './board-toolbar-share-panel'
import { BoardToolbarSwitcher } from './board-toolbar-switcher'
import { BoardToolbarIconButton } from './board-toolbar-tooltip'
import { useToolbarSaveStatus } from './use-toolbar-save-status'
import { NEW_BOARD_DOCK, NEW_BOARD_SLIDE, useNewBoardHandoff } from './use-new-board-handoff'
import { blurSwap, blurSwapHidden } from '~/src/lib/ui/blur-swap'

type Mode = 'idle' | 'rename' | 'delete' | 'share'

// How long the name glints after a rename: its 0.3s wait (animate-name-glint) and the 1.1s sweep, plus a little.
const RENAMED_MS = 1600

// One thing moves at a time: the dock's top edge. Contents only fade, after the edge starts moving.
const EASE = [0.2, 0.8, 0.2, 1] as const
const grow: Transition = { height: { duration: 0.32, ease: EASE }, opacity: { duration: 0.18, delay: 0.1 } }
const shrink: Transition = { height: { duration: 0.3, ease: EASE }, opacity: { duration: 0.1 } }
const rowBack: Transition = { height: { duration: 0.3, ease: EASE }, opacity: { duration: 0.18, delay: 0.12 } }

/**
 * The board's floating toolbar: a glass dock (switch board, favorite, rename, share, more) and New category beside it.
 * Renaming, sharing and deleting grow the dock into a card in place; New category stays put, disabled, until it closes.
 */
const BoardToolbar: React.FC = () => {
  const { board } = useBoard()

  const navigate = useNavigate()

  const handoff = useNewBoardHandoff()

  const { mutate: favoriteBoard } = useFavoriteBoardMutation(board.slug)

  const { mutate: duplicateBoard, isPending: isDuplicating } = useDuplicateBoardMutation(board.slug)

  const [mode, setMode] = useState<Mode>('idle')

  // Hidden while a card is open: the card shows its own save.
  const status = useToolbarSaveStatus(board.slug, mode !== 'idle')

  const [justRenamed, setJustRenamed] = useState(false)

  const [dockElement, setDockElement] = useState<HTMLDivElement | null>(null)

  const renameButtonRef = useRef<HTMLButtonElement>(null)

  const moreButtonRef = useRef<HTMLButtonElement>(null)

  const shareButtonRef = useRef<HTMLButtonElement>(null)

  const previousModeRef = useRef<Mode>(mode)

  // Closing a card hands focus back to the button that opened it.
  useEffect(() => {
    const previous = previousModeRef.current
    previousModeRef.current = mode
    if (mode !== 'idle' || previous === 'idle') return
    const triggers = { rename: renameButtonRef, delete: moreButtonRef, share: shareButtonRef }
    triggers[previous].current?.focus({ preventScroll: true })
  }, [mode])

  useEffect(() => {
    if (!justRenamed) return
    const timer = setTimeout(() => setJustRenamed(false), RENAMED_MS)
    return () => clearTimeout(timer)
  }, [justRenamed])

  const close = () => setMode('idle')

  const handleRenamed = () => {
    close()
    setJustRenamed(true)
  }

  const isEditing = mode !== 'idle'

  // Escape closes an open card, wherever focus is.
  useEffect(() => {
    if (!isEditing) return
    const handleKeyDown = (evt: KeyboardEvent) => {
      if (evt.key === 'Escape') setMode('idle')
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isEditing])

  return (
    <Tooltip.Provider delay={200}>
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-(--z-board-toolbar) flex justify-center px-4">
        <div className="pointer-events-auto flex items-end gap-2">
          <motion.div
            ref={setDockElement}
            // Arriving from New Board, the dock slides in from its "Creating" bar. Only while it slides: later, the
            // rename and delete cards resize the dock, and that mustn't animate as a layout change.
            layoutId={handoff.stage === 'sliding' ? NEW_BOARD_DOCK : undefined}
            transition={NEW_BOARD_SLIDE}
            onLayoutAnimationComplete={handoff.slid}
            className={cn(
              // The rise sits on the dock itself, not a wrapper: an ancestor's opacity would cut off its backdrop blur.
              // The slide from New Board replaces it.
              !handoff.arrived && 'animate-toolbar-rise motion-reduce:animate-none',
              'relative overflow-hidden rounded-xl border border-white/10 bg-zinc-800/60 shadow-2xl ring-1 inset-shadow-xs shadow-black/70 ring-black/50 inset-shadow-white/5 backdrop-blur-lg backdrop-saturate-150',
              // The focus ring's gap matches the glass.
              'focus-gap-zinc-800'
            )}>
            {/* The card grows from the dock's top edge. contain-inline-size keeps it to the dock's width: the row sets that. */}
            <AnimatePresence initial={false}>
              {isEditing && (
                <motion.div
                  key={mode}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1, transition: grow }}
                  exit={{ height: 0, opacity: 0, transition: shrink }}
                  className="overflow-hidden contain-inline-size">
                  {mode === 'rename' && <BoardToolbarRenamePanel onClose={close} onRenamed={handleRenamed} />}
                  {mode === 'delete' && <BoardToolbarDeletePanel onClose={close} />}
                  {mode === 'share' && <BoardToolbarSharePanel onClose={close} />}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Folded away (not removed) while a card is open, so the dock keeps its width. Relative, so its absolute
                bits (the save status's sr-only text) fold with it: escaping, they'd make the dock scroll. */}
            <motion.div
              initial={false}
              animate={
                isEditing
                  ? { height: 0, opacity: 0, transition: shrink }
                  : { height: 'auto', opacity: 1, transition: rowBack }
              }
              inert={isEditing}
              className="relative overflow-hidden">
              {/* Arriving from New Board, the row waits blurred out, a step low, while "Creating …" holds its place;
                  then it fades up into place. */}
              <div
                className={cn(
                  'flex h-11 items-center px-1 whitespace-nowrap',
                  handoff.arrived && blurSwap,
                  handoff.stage === 'sliding' && cn(blurSwapHidden, 'translate-y-1')
                )}>
                <BoardToolbarSwitcher status={status} justRenamed={justRenamed} anchor={dockElement} />

                <div className="ml-1 flex items-center gap-0.5">
                  <BoardToolbarIconButton
                    label={board.is_favorite ? 'Unfavorite board' : 'Favorite board'}
                    onClick={() => favoriteBoard({ is_favorite: !board.is_favorite })}>
                    <FavoriteIcon value={board.is_favorite} />
                  </BoardToolbarIconButton>

                  <BoardToolbarIconButton ref={renameButtonRef} label="Rename board" onClick={() => setMode('rename')}>
                    <Icon icon={PencilIcon} />
                  </BoardToolbarIconButton>

                  {/* Indigo, with a globe, while the board is public. */}
                  <BoardToolbarIconButton
                    ref={shareButtonRef}
                    label={board.is_public ? 'Share board (public)' : 'Share board'}
                    onClick={() => setMode('share')}
                    className={cn(
                      board.is_public && 'text-primary-300 hover:bg-primary-500/20 hover:text-primary-200'
                    )}>
                    <Icon icon={board.is_public ? GlobeAltIcon : LinkIcon} />
                  </BoardToolbarIconButton>

                  <BoardToolbarMoreMenu
                    ref={moreButtonRef}
                    isDuplicating={isDuplicating}
                    onDuplicate={() => duplicateBoard(undefined, { onSuccess: (copy) => navigate(`/b/${copy.slug}`) })}
                    onDelete={() => setMode('delete')}
                  />
                </div>

                {status === 'error' && (
                  <span className="mr-1 ml-3 flex h-7 items-center gap-1.5 rounded-md bg-red-500/16 px-2.5 text-xs font-semibold text-red-200">
                    <span className="text-red-400">
                      <Icon icon={ExclamationCircleIcon} size={16} />
                    </span>
                    Couldn't save. Change undone.
                  </span>
                )}
              </div>
            </motion.div>

            {/* New Board's "Creating …", carried over from its bar, then lifted and blurred out as the row comes up */}
            {handoff.stage && (
              <p
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-0 grid animate-creating-glint place-items-center bg-creating-glint bg-clip-text font-semibold text-transparent motion-reduce:animate-none',
                  blurSwap,
                  handoff.stage === 'swapping' && cn(blurSwapHidden, '-translate-y-1')
                )}>
                Creating {handoff.start}
              </p>
            )}
          </motion.div>

          <div className="flex animate-toolbar-rise motion-reduce:animate-none">
            <BoardToolbarAddCategoryButton locked={isEditing} />
          </div>
        </div>
      </div>
    </Tooltip.Provider>
  )
}

export { BoardToolbar }
