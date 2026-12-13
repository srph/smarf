import React, { createContext, useContext, useState } from 'react'
import { cn } from 'cn'
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { Tooltip } from '~/src/components/tooltip/tooltip'

type Handle = BaseTooltip.Handle<React.ReactNode>

const HandleContext = createContext<Handle | null>(null)

/**
 * One tooltip for a whole toolbar. Moving between buttons glides it across and resizes it,
 * cross-fading the labels, instead of popping a fresh one.
 */
const BoardToolbarTooltips: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => BaseTooltip.createHandle<React.ReactNode>())

  return (
    <BaseTooltip.Provider delay={200}>
      <HandleContext value={handle}>{children}</HandleContext>

      <BaseTooltip.Root handle={handle}>
        {({ payload }) => (
          <BaseTooltip.Portal>
            <BaseTooltip.Positioner
              side="top"
              sideOffset={10}
              className={cn(
                'z-(--z-popover) h-(--positioner-height) w-(--positioner-width)',
                'transition-[top,left,right,bottom,transform] duration-300 ease-morph data-instant:transition-none'
              )}>
              <BaseTooltip.Popup
                className={cn(
                  'relative h-(--popup-height,auto) w-(--popup-width,auto) rounded-md border border-zinc-700 bg-zinc-950 text-xs text-zinc-200 shadow-lg shadow-black/60',
                  'transition-[opacity,translate,width,height] duration-300 ease-morph data-instant:transition-none',
                  'data-ending-style:translate-y-1 data-ending-style:opacity-0 data-ending-style:duration-150',
                  'data-starting-style:translate-y-1 data-starting-style:opacity-0'
                )}>
                {/* The old label slides out the way the pointer moves; the new one slides in behind it. */}
                <BaseTooltip.Viewport
                  className={cn(
                    'relative size-full overflow-clip',
                    '[&>*]:w-max [&>*]:max-w-96 [&>*]:px-2 [&>*]:py-1',
                    '[&>*]:transition-[opacity,translate] [&>*]:duration-300 [&>*]:ease-morph',
                    '[&>[data-previous]]:w-(--popup-width) [&>[data-previous][data-ending-style]]:opacity-0',
                    '[&>[data-current][data-starting-style]]:opacity-0',
                    'data-[activation-direction~=right]:[&>[data-current][data-starting-style]]:translate-x-3',
                    'data-[activation-direction~=right]:[&>[data-previous][data-ending-style]]:-translate-x-3',
                    'data-[activation-direction~=left]:[&>[data-current][data-starting-style]]:-translate-x-3',
                    'data-[activation-direction~=left]:[&>[data-previous][data-ending-style]]:translate-x-3'
                  )}>
                  {payload}
                </BaseTooltip.Viewport>
              </BaseTooltip.Popup>
            </BaseTooltip.Positioner>
          </BaseTooltip.Portal>
        )}
      </BaseTooltip.Root>
    </BaseTooltip.Provider>
  )
}

interface Props {
  label: React.ReactNode
  // The element that shows the tooltip on hover and focus. Base UI passes it props and a ref.
  children: React.ReactElement
  disabled?: boolean
}

/** A toolbar hint above its trigger. Inside `BoardToolbarTooltips` it shares the toolbar's one tooltip. */
const BoardToolbarTooltip: React.FC<Props> = ({ label, children, disabled }) => {
  const handle = useContext(HandleContext)

  if (!handle)
    return (
      <Tooltip side="top" label={label} disabled={disabled}>
        {children}
      </Tooltip>
    )

  return <BaseTooltip.Trigger handle={handle} payload={label} disabled={disabled} render={children} />
}

interface IconButtonProps extends React.ComponentProps<'button'> {
  // Read by screen readers and shown as the tooltip.
  label: string
}

/** A 36px icon button in the dock, with its label as a tooltip. Menu and popover triggers can render it. */
const BoardToolbarIconButton: React.FC<IconButtonProps> = ({ label, className, ...props }) => (
  <BoardToolbarTooltip label={label}>
    <button
      type="button"
      aria-label={label}
      {...props}
      className={cn(
        'grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-zinc-400 transition-[background-color,color,scale] duration-150',
        'hover:bg-white/9 hover:text-zinc-50 active:scale-94 data-popup-open:bg-white/9 data-popup-open:text-zinc-50',
        'focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
    />
  </BoardToolbarTooltip>
)

export { BoardToolbarTooltips, BoardToolbarTooltip, BoardToolbarIconButton }
