import type { ReactNode, HTMLAttributes } from 'react'

/**
 * Ledger table — mono uppercase header on ink, sticky header, 1px row
 * separators, row hover. Compose with Th / Td for cells.
 */
export function Table({
  columns,
  children,
  className = '',
}: {
  columns: ReactNode[]
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`border-hair border-ink overflow-x-auto ${className}`}>
      <table className="w-full border-collapse text-left">
        <thead className="sticky top-0 z-10">
          <tr className="bg-ink text-canvas">
            {columns.map((c, i) => (
              <th
                key={i}
                className="font-mono text-[11px] tracking-[0.08em] uppercase font-medium text-ondark-muted px-[16px] py-3 whitespace-nowrap"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function Tr({
  className = '',
  dimmed = false,
  children,
  ...rest
}: HTMLAttributes<HTMLTableRowElement> & { dimmed?: boolean }) {
  return (
    <tr
      className={`border-t border-hairline transition-colors duration-150 hover:bg-rowhover ${
        dimmed ? 'opacity-50' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </tr>
  )
}

export function Td({ className = '', children, ...rest }: HTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={`px-[16px] py-3 text-[14px] align-middle ${className}`} {...rest}>
      {children}
    </td>
  )
}
