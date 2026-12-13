import React, { useEffect, useState } from 'react'
import { cn } from 'cn'
import { AnimatePresence, motion, useIsPresent, type Transition } from 'motion/react'
import { ChevronLeftIcon, ExclamationCircleIcon } from '@heroicons/react/20/solid'
import { Icon } from '~/src/components/icon/icon'
import { GAMES, GAME_ORDER } from '~/src/lib/board/games'
import { NEW_BOARD_DOCK } from '~/src/routes/app.boards.id/use-new-board-handoff'
import { type Game } from '~/src/types/api'
import { StartPreview } from './start-preview'
import { type ResolvedStart, type Start } from './starts/start'

/** choosing: the tray. saving: folded into a dock-sized "Creating …" bar. failed: the tray again, saying so. */
type TrayPhase = 'choosing' | 'saving' | 'failed'

interface Props {
  phase: TrayPhase
  /** The board's game once it's chosen; until then the tray asks for one. */
  game: Game | null
  onChooseGame: (game: Game | null) => void
  /** The start being saved, or the one that failed. */
  chosen: ResolvedStart | undefined
  /** Set once the fold has finished: the bar takes the id the dock on /b/:id slides in from. */
  folded: boolean
  /** The chosen game's starts. */
  starts: ResolvedStart[]
  onHover: (id: Start['id'] | null) => void
  onChoose: (start: ResolvedStart) => void
}

// The tray's width, and the bar's: the dock's (its fixed-width switcher, three icon buttons, padding and border),
// which the bar slides into once the board opens.
const TRAY = { width: 840 }
const BAR = { width: 320, height: 46 }

/** The fold into the bar (and back out after a failure). The route waits this long before it opens the board. */
const FOLD_MS = 500
const fold: Transition = { duration: FOLD_MS / 1000, ease: [0.3, 0.7, 0.2, 1] }
// toolbar-rise, the dock's own entrance
const rise: Transition = { duration: 0.5, ease: [0.3, 0.7, 0.2, 1], delay: 0.1 }
// From one step to the other, the tray's height follows its new content.
const morph: Transition = { duration: 0.44, ease: [0.3, 0.7, 0.2, 1] }

// The step going out blurs away; the new one's heading fades in, then its cards rise one after another.
const stepExit = { opacity: 0, filter: 'blur(6px)', transition: { duration: 0.2, ease: 'easeOut' } } as const
const headingIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.26, delay: 0.12, ease: 'easeOut' } }
} as const
const cardIn = (i: number) =>
  ({
    initial: { opacity: 0, y: 12, scale: 0.98, filter: 'blur(4px)' },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: 'blur(0px)',
      transition: { duration: 0.42, delay: 0.14 + i * 0.06, ease: [0.3, 0.7, 0.2, 1] }
    }
  }) as const

// The cards both steps share: a glass tile whose rim brightens on hover. The button is the `group` its art reads.
const CARD =
  'group flex cursor-pointer flex-col rounded-xl text-left inset-ring inset-ring-white/6 transition-[background-color,box-shadow,translate] duration-150 hover:inset-ring-white/14 focus-visible:ring-focus'
// A start also lifts on hover; a game card's art zooms and takes its colour instead.
const LIFT = 'hover:-translate-y-0.5 focus-visible:-translate-y-0.5 motion-reduce:hover:translate-y-0'

/** One of the tray's steps. Going out, it fades where it was, and can't be clicked or read meanwhile. */
const TrayStep: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isPresent = useIsPresent()
  return (
    <motion.div exit={stepExit} inert={!isPresent} aria-hidden={!isPresent || undefined}>
      {children}
    </motion.div>
  )
}

/** The tray's height, measured, so a change of step can animate it. Undefined until it's measured (or without
 * ResizeObserver, as in tests), which leaves the height auto. */
const useHeight = (element: HTMLElement | null) => {
  const [height, setHeight] = useState<number>()
  useEffect(() => {
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight))
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])
  return height
}

/**
 * New Board's tray, in the board toolbar's place: first "New board for" Dota 2 or Deadlock, then "Start this <game>
 * board with" that game's three starts, with Back to the games. Choosing a start folds the tray into a dock-sized bar
 * ("Creating Tier List") while the board saves.
 */
const StartTray: React.FC<Props> = ({ phase, game, onChooseGame, chosen, folded, starts, onHover, onChoose }) => {
  const saving = phase === 'saving'
  const [trayElement, setTrayElement] = useState<HTMLDivElement | null>(null)
  const height = useHeight(trayElement)

  // Each step's own, since the step going out is still there while the next one comes in
  const heading = `start-tray-heading-${game ?? 'games'}`

  return (
    // The toolbar's own wrapper, so the bar ends up centred where the dock's row will be.
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-(--z-board-toolbar) flex justify-center px-4">
      <motion.section
        // Folded, the heading is gone and the bar's text names it
        aria-labelledby={saving ? undefined : heading}
        aria-label={saving ? `Creating ${chosen?.name}` : undefined}
        aria-busy={saving || undefined}
        layoutId={folded ? NEW_BOARD_DOCK : undefined}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0, ...(saving ? BAR : { ...TRAY, height: height ?? 'auto' }) }}
        transition={{ default: fold, height: saving ? fold : morph, opacity: rise, y: rise }}
        onPointerLeave={() => onHover(null)}
        className={cn(
          'pointer-events-auto relative overflow-hidden rounded-xl border border-white/10 shadow-2xl ring-1 inset-shadow-xs shadow-black/70 ring-black/50 inset-shadow-white/5 backdrop-blur-lg backdrop-saturate-150 transition-colors duration-500',
          // The bar is the dock's glass, so the two look the same when one takes over from the other.
          saving ? 'bg-zinc-800/60' : 'bg-zinc-800/88'
        )}>
        <AnimatePresence initial={false}>
          {saving ? (
            <motion.p
              key="bar"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.3 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="absolute inset-0 grid animate-creating-glint place-items-center bg-creating-glint bg-clip-text font-semibold whitespace-nowrap text-transparent motion-reduce:animate-none">
              Creating {chosen?.name}
            </motion.p>
          ) : (
            <motion.div
              key="tray"
              ref={setTrayElement}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.2 } }}
              exit={{ opacity: 0, transition: { duration: 0.18 } }}
              // The tray's full width, so its contents don't reflow while it folds; the section clips them. Relative,
              // so the step going out stays put (popLayout) while the new one sets the height.
              className="relative p-3"
              style={TRAY}>
              <AnimatePresence initial={false} mode="popLayout">
                {game === null ? (
                  <TrayStep key="games">
                    <motion.div {...headingIn} className="flex min-h-9 items-center px-1 pb-2.5">
                      <h2 id="start-tray-heading-games" className="font-semibold text-zinc-200">
                        New board for
                      </h2>
                    </motion.div>

                    <div className="grid grid-cols-2 gap-2">
                      {GAME_ORDER.map((g, i) => (
                        <motion.button
                          key={g}
                          {...cardIn(i)}
                          type="button"
                          onClick={() => onChooseGame(g)}
                          className={cn(CARD, 'relative isolate h-46 justify-end overflow-hidden px-4 pb-4')}>
                          {/* Grey until hovered or focused, like the starts' previews */}
                          <img
                            src={GAMES[g].art}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="absolute inset-0 -z-20 size-full object-cover brightness-55 grayscale-90 transition-[filter,scale] duration-500 ease-morph group-hover:scale-104 group-hover:brightness-100 group-hover:grayscale-0 group-focus-visible:scale-104 group-focus-visible:brightness-100 group-focus-visible:grayscale-0 motion-reduce:group-hover:scale-100"
                            style={{ objectPosition: GAMES[g].artPosition }}
                          />
                          {/* The scrim the name and blurb sit on */}
                          <span className="absolute inset-0 -z-10 bg-linear-to-t from-zinc-900/96 from-8% via-zinc-900/55 via-42% to-transparent to-72%" />
                          <span className="flex items-center font-semibold">
                            {GAMES[g].name}
                            {GAMES[g].isNew && (
                              <span className="ml-1.5 rounded-sm bg-primary-500/25 px-1.5 text-2xs font-bold tracking-wide text-primary-200 uppercase">
                                New
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 text-xs text-zinc-400">{GAMES[g].blurb}</span>
                        </motion.button>
                      ))}
                    </div>
                  </TrayStep>
                ) : (
                  <TrayStep key={game}>
                    <motion.div {...headingIn} className="flex min-h-9 items-center justify-between gap-4 px-1 pb-2.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onChooseGame(null)}
                          title="Choose another game"
                          aria-label="Choose another game"
                          className="-ml-1 grid size-7 cursor-pointer place-items-center rounded-md text-zinc-400 transition-colors duration-150 hover:bg-white/7 hover:text-zinc-50 focus-visible:ring-focus">
                          <Icon icon={ChevronLeftIcon} size={18} />
                        </button>
                        <h2 id={heading} className="font-semibold text-zinc-200">
                          Start this <span className="text-zinc-50">{GAMES[game].name}</span> board with
                        </h2>
                      </div>
                      {phase === 'failed' && (
                        <p role="alert" className="flex items-center gap-1.5 text-sm text-red-300">
                          <span className="text-red-400">
                            <Icon icon={ExclamationCircleIcon} size={16} />
                          </span>
                          Couldn't create the board. Choose again.
                        </p>
                      )}
                    </motion.div>

                    <div className="grid grid-cols-3 gap-2">
                      {starts.map((start, i) => (
                        <motion.button
                          key={start.id}
                          {...cardIn(i)}
                          type="button"
                          onClick={() => onChoose(start)}
                          onPointerEnter={() => onHover(start.id)}
                          onFocus={() => onHover(start.id)}
                          onBlur={() => onHover(null)}
                          className={cn(
                            CARD,
                            LIFT,
                            'bg-white/3 px-1.5 pt-1.5 pb-2.5 hover:bg-white/7 focus-visible:bg-white/7'
                          )}>
                          <StartPreview start={start} />
                          <span className="px-1 font-semibold">{start.name}</span>
                          <span className="mt-0.5 px-1 text-xs text-zinc-400">{start.description}</span>
                        </motion.button>
                      ))}
                    </div>
                  </TrayStep>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </div>
  )
}

export { type TrayPhase, FOLD_MS, StartTray }
