import type { ComponentProps, CSSProperties } from 'react'
import { cn } from '../../class-names'

/** The smallest width of a column of a {@link CardGrid}. */
export type CardGridMin = 'sm' | 'md' | 'lg'

const minWidth: Record<CardGridMin, string> = { sm: '10rem', md: '15rem', lg: '20rem' }

/** Props of {@link CardGrid}. */
export interface CardGridProps extends ComponentProps<'div'> {
  /**
   * The smallest width of a column: `sm` 160 px for small tiles, `md` 240 px for stat cards (default), `lg` 320 px
   * for cards with a chart or a picture. The grid makes as many equal columns as fit.
   */
  min?: CardGridMin
}

/**
 * A grid of cards or tiles with equal columns. The number of columns follows the width of the grid, not of the
 * screen, so the same grid works in a page, a panel and a dialog. A column is never wider than the grid.
 *
 * @param props - `min` and any `div` props.
 * @returns The grid.
 */
export function CardGrid ({ min = 'md', className, style, ...props }: CardGridProps) {
  return (
    <div
      data-slot='card-grid'
      className={cn('grid grid-cols-[repeat(auto-fill,minmax(min(100%,var(--card-grid-min)),1fr))] gap-4', className)}
      style={{ '--card-grid-min': minWidth[min], ...style } as CSSProperties}
      {...props}
    />
  )
}
