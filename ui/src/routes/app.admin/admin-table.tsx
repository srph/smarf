import React from 'react'
import { cn } from 'cn'

// shadcn/ui's Table (ui.shadcn.com/docs/components/table), in zinc: a header row of muted labels over rows split by
// hairlines. Numbers and dates sit right, under right-aligned headers, so their columns line up.

type Align = 'left' | 'right'

const aligns: Record<Align, string> = {
  left: 'text-left',
  right: 'text-right tabular-nums'
}

const Root: React.FC<React.ComponentProps<'table'>> = ({ className, ...props }) => (
  <div className="relative w-full overflow-x-auto">
    <table className={cn('w-full caption-bottom text-sm', className)} {...props} />
  </div>
)

const Header: React.FC<React.ComponentProps<'thead'>> = ({ className, ...props }) => (
  <thead className={className} {...props} />
)

const Body: React.FC<React.ComponentProps<'tbody'>> = ({ className, ...props }) => (
  // Rows light up on hover; the last drops its rule, since the surface's border closes the table.
  <tbody className={cn('*:transition-colors *:last:border-0 *:hover:bg-zinc-800/50', className)} {...props} />
)

const Row: React.FC<React.ComponentProps<'tr'>> = ({ className, ...props }) => (
  <tr className={cn('border-b border-zinc-800', className)} {...props} />
)

type CellProps<T extends 'th' | 'td'> = React.ComponentProps<T> & { align?: Align }

const Head: React.FC<CellProps<'th'>> = ({ align = 'left', className, ...props }) => (
  <th
    className={cn(
      'h-10 px-4 align-middle text-xs font-medium whitespace-nowrap text-zinc-400',
      aligns[align],
      className
    )}
    {...props}
  />
)

const Cell: React.FC<CellProps<'td'>> = ({ align = 'left', className, ...props }) => (
  <td className={cn('px-4 py-3 align-middle whitespace-nowrap', aligns[align], className)} {...props} />
)

const AdminTable = { Root, Header, Body, Row, Head, Cell }

export { AdminTable }
