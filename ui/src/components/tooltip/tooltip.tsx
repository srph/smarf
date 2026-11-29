import React from 'react'
import { cn } from 'cn'
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'

interface Props {
  label: React.ReactNode
  // The element that shows the tooltip on hover and focus. Base UI passes it props and a ref.
  children: React.ReactElement
  disabled?: boolean
  side?: 'top' | 'bottom' | 'left' | 'right'
}

/** A small dark hint beside its trigger. Wrap a group in `TooltipProvider` so moving between triggers skips the delay. */
const Tooltip: React.FC<Props> = ({ label, children, disabled, side = 'top' }) => (
  <BaseTooltip.Root disabled={disabled}>
    <BaseTooltip.Trigger render={children} />
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner side={side} sideOffset={10} className="z-(--z-popover)">
        <BaseTooltip.Popup
          className={cn(
            'max-w-96 rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs text-zinc-200 shadow-lg shadow-black/60',
            'transition-[opacity,translate] duration-150 data-instant:transition-none',
            'data-ending-style:translate-y-1 data-ending-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:opacity-0'
          )}>
          {label}
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  </BaseTooltip.Root>
)

const TooltipProvider = BaseTooltip.Provider

export { Tooltip, TooltipProvider }
