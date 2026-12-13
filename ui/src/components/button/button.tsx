import React from 'react'
import { cn } from 'cn'
import { Icon, type IconComponent } from '../icon/icon'

type Variant = 'primary' | 'clear' | 'danger'

type Size = 'sm' | 'md'

interface ButtonProps {
  block?: boolean
  variant?: Variant
  /** md by default; sm is shorter, for tight bars like the navigation. */
  size?: Size
  icon?: IconComponent
  /** The icon's colour; primary-200 by default. */
  iconClassName?: string
  type?: 'button' | 'submit'
  disabled?: boolean
  /** Working on its action: disables the button but keeps it at full color, with a progress cursor. ButtonLoader shows the spinner. */
  busy?: boolean
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void
  ref?: React.Ref<HTMLButtonElement>
}

const variants: Record<Variant, string> = {
  primary: 'bg-primary-500 enabled:hover:bg-primary-600',
  danger: 'bg-red-500 enabled:hover:bg-red-600',
  clear: 'border border-zinc-700 enabled:hover:bg-zinc-800'
}

const sizes: Record<Size, { button: string; icon: string; iconSize: number }> = {
  sm: { button: 'px-2 py-1 has-data-button-icon:pr-2.5', icon: 'mr-1.5', iconSize: 16 },
  md: { button: 'p-2 has-data-button-icon:pr-3', icon: 'mr-2', iconSize: 18 }
}

const Button: React.FC<React.PropsWithChildren<ButtonProps>> = ({
  children,
  icon,
  iconClassName = 'text-primary-200',
  variant = 'primary',
  size = 'md',
  type = 'button',
  onClick,
  block = false,
  disabled = false,
  busy = false,
  ref
}) => {
  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cn(
        // A leading icon weighs down the left side, so the right side gets more room to balance it.
        // Clipped so ButtonLoader's content is cut at the button's edge while its width tweens.
        'w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg text-center text-sm font-bold text-zinc-50 transition-[background-color,box-shadow] duration-200',
        'focus-visible:ring-focus disabled:not-aria-busy:cursor-not-allowed disabled:not-aria-busy:opacity-75 aria-busy:cursor-progress',
        block ? 'flex' : 'inline-flex',
        sizes[size].button,
        variants[variant]
      )}>
      {icon ? (
        <div className={cn(sizes[size].icon, iconClassName)} data-button-icon>
          <Icon icon={icon} size={sizes[size].iconSize} />
        </div>
      ) : null}
      <span>{children}</span>
    </button>
  )
}

export { Button, type ButtonProps }
