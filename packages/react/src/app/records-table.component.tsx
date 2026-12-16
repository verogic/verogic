import { useVirtualizer } from '@tanstack/react-virtual'
import { ArrowDown, ArrowUp, ArrowUpDown, Ellipsis } from 'lucide-react'
import { type ReactNode, useRef } from 'react'
import { cn } from '../class-names'
import { Button, Checkbox, DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui'

/** A column of a {@link RecordsTable}. */
export interface RecordsColumn<Row> {
  /** A stable key for the column. */
  key:        string
  /** The heading. */
  header:     ReactNode
  /** Draws the cell of a row. */
  cell:       (row: Row) => ReactNode
  /** `end` for numbers, so digits line up. */
  align?:     'start' | 'end'
  /** Makes the heading a button that asks the caller to sort by this column. */
  sortable?:  boolean
  className?: string
}

/** The sort order of a {@link RecordsTable}: the column key and the direction. */
export interface RecordsSort {
  key:       string
  direction: 'asc' | 'desc'
}

/** Props of {@link RecordsTable}. */
export interface RecordsTableProps<Row> {
  /** The rows to show. */
  rows:              readonly Row[]
  columns:           readonly RecordsColumn<Row>[]
  /** A stable id of a row. */
  getRowId:          (row: Row) => string
  /** The ids of the selected rows. Selection is on when this is given. */
  selected?:         ReadonlySet<string>
  /** Called with the new selection. */
  onSelectedChange?: (selected: Set<string>) => void
  /** The items of a row's actions menu. */
  rowActions?:       (row: Row) => ReactNode
  /** The current sort. The caller sorts the rows. The table only shows the order and asks for a change. */
  sort?:             RecordsSort
  /** Called with the new sort when someone presses a sortable heading. */
  onSortChange?:     (sort: RecordsSort) => void
  /** The highest height of the table in px. The table then scrolls inside, and the heading row stays on top. */
  maxHeight?:        number
  /**
   * Draws only the rows in view, for long lists. It needs `maxHeight`. Rows must keep the same height,
   * `rowHeight` (default 41 px).
   */
  virtual?:          boolean
  /** The height of one row in px, for `virtual`. */
  rowHeight?:        number
  /** The accessible name of the table. */
  label:             string
  className?:        string
}

/**
 * Gives the sort that a press on a sortable heading asks for: the other direction on the sorted column,
 * otherwise ascending.
 *
 * @param key - The key of the pressed column.
 * @param sort - The current sort.
 * @returns The next sort.
 */
function nextSort (key: string, sort: RecordsSort | undefined): RecordsSort {
  if (sort?.key !== key) return { key, direction: 'asc' }

  return { key, direction: sort.direction === 'asc' ? 'desc' : 'asc' }
}

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const

/**
 * The RecordsTable pattern: a data table with row selection, a select-all box, a row actions menu and sortable
 * headings. The caller sorts the rows. With `maxHeight` the table scrolls inside and keeps its heading row on top.
 * With `virtual` too, it draws only the rows in view.
 *
 * @param props - Rows, columns, row ids, selection, row actions, sort and the scroll options.
 * @returns The table.
 */
export function RecordsTable<Row> ({ rows, columns, getRowId, selected, onSelectedChange, rowActions, sort, onSortChange, maxHeight, virtual = false, rowHeight = 41, label, className }: RecordsTableProps<Row>) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const isVirtual = virtual && maxHeight !== undefined
  const virtualizer = useVirtualizer({
    count:            rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize:     () => rowHeight,
    overscan:         8,
    enabled:          isVirtual,
    initialRect:      { width: 0, height: maxHeight ?? 0 },
  })
  const selectable = selected !== undefined
  const ids = rows.map((row) => getRowId(row))
  const picked = ids.filter((id) => selected?.has(id)).length
  const allState = picked === 0 ? false : (picked === ids.length ? true : 'indeterminate')
  const columnCount = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)
  const items = isVirtual ? virtualizer.getVirtualItems() : []
  const visible = isVirtual ? items.map((item) => rows[item.index] as Row) : rows
  const padTop = items[0]?.start ?? 0
  const padBottom = isVirtual ? virtualizer.getTotalSize() - (items.at(-1)?.end ?? 0) : 0

  function toggle (id: string, on: boolean) {
    const next = new Set(selected)
    if (on) next.add(id)
    else next.delete(id)
    onSelectedChange?.(next)
  }

  function toggleAll (on: boolean) {
    const next = new Set(selected)
    for (const id of ids) {
      if (on) next.add(id)
      else next.delete(id)
    }
    onSelectedChange?.(next)
  }

  function heading (column: RecordsColumn<Row>) {
    if (!column.sortable) return column.header
    const direction = sort?.key === column.key ? sort.direction : undefined
    const Icon = direction === undefined ? ArrowUpDown : (direction === 'asc' ? ArrowUp : ArrowDown)

    return (
      <button
        type='button'
        data-slot='records-sort'
        className={cn(
          // Layout: the button lines up with the heading text.
          '-mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5',
          // States: hover, keyboard focus and the sorted column.
          'outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
          direction !== undefined && 'text-foreground',
          column.align === 'end' && 'flex-row-reverse',
        )}
        onClick={() => onSortChange?.(nextSort(column.key, sort))}
      >
        {column.header}
        <Icon aria-hidden='true' className={cn('size-3.5', direction === undefined && 'opacity-50')} />
      </button>
    )
  }

  return (
    <div
      ref={scrollRef}
      data-slot='table-container'
      className={cn('relative w-full overflow-x-auto', maxHeight !== undefined && 'overflow-y-auto')}
      style={maxHeight === undefined ? undefined : { maxHeight }}
    >
      <table data-slot='records-table' aria-label={label} aria-rowcount={isVirtual ? rows.length + 1 : undefined} className={cn('w-full min-w-[760px] caption-bottom border-collapse text-[0.8125rem]', className)}>
        <TableHeader className={cn(maxHeight !== undefined && 'sticky top-0 z-10 bg-background shadow-[inset_0_-1px_0_var(--border)]')}>
          <TableRow className='hover:bg-transparent'>
            {selectable && <TableHead className='w-9'><Checkbox aria-label='Select all rows' checked={allState} onCheckedChange={(state) => toggleAll(state === true)} /></TableHead>}
            {columns.map((column) => (
              <TableHead
                key={column.key}
                aria-sort={column.sortable ? (sort?.key === column.key ? ARIA_SORT[sort.direction] : 'none') : undefined}
                className={cn(column.align === 'end' && 'text-end', column.className)}
              >
                {heading(column)}
              </TableHead>
            ))}
            {rowActions && <TableHead className='w-11'><span className='sr-only'>Actions</span></TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {padTop > 0 && <tr aria-hidden='true' style={{ height: padTop }}><td colSpan={columnCount} /></tr>}
          {visible.map((row, position) => {
            const id = getRowId(row)
            const isSelected = selected?.has(id) ?? false
            const index = isVirtual ? (items[position]?.index ?? position) : position

            return (
              <TableRow key={id} aria-rowindex={isVirtual ? index + 2 : undefined} data-state={isSelected ? 'selected' : undefined} style={isVirtual ? { height: rowHeight } : undefined}>
                {selectable && <TableCell><Checkbox aria-label={`Select ${id}`} checked={isSelected} onCheckedChange={(state) => toggle(id, state === true)} /></TableCell>}
                {columns.map((column) => <TableCell key={column.key} className={cn(column.align === 'end' && 'text-end tabular-nums', column.className)}>{column.cell(row)}</TableCell>)}
                {rowActions && (
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant='ghost' size='icon-sm' aria-label={`Actions for ${id}`}><Ellipsis /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align='end'>{rowActions(row)}</DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                )}
              </TableRow>
            )
          })}
          {padBottom > 0 && <tr aria-hidden='true' style={{ height: padBottom }}><td colSpan={columnCount} /></tr>}
        </TableBody>
      </table>
    </div>
  )
}
