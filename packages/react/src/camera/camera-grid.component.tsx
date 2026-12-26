import { Children, type CSSProperties, isValidElement, type ReactNode } from 'react'
import { cn } from '../class-names'
import { cameraGridColumns } from './camera-grid.algorithm'

/** Props of {@link CameraGrid}. */
export interface CameraGridProps {
  /** The tiles, one `CameraTile` for each camera. */
  children:   ReactNode
  /** The number of columns from the `sm` breakpoint. Default: it follows the number of cameras. */
  columns?:   number
  /** The name of the list for assistive technology. Default "Cameras". */
  label?:     string
  className?: string
}

/**
 * A grid of camera tiles. The number of columns follows the number of cameras (1, 2, 3 or 4), so the grid keeps a
 * shape near a square. Below the `sm` breakpoint the tiles go one under the other.
 *
 * @param props - The tiles, the columns and the label.
 * @returns The grid, as a list.
 */
export function CameraGrid ({ children, columns, label = 'Cameras', className }: CameraGridProps) {
  // eslint-disable-next-line @eslint-react/no-children-to-array -- the grid must count its tiles to choose the columns, and toArray gives each tile a key.
  const tiles = Children.toArray(children)

  return (
    <ul
      data-slot='camera-grid'
      aria-label={label}
      className={cn('m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-[repeat(var(--camera-grid-columns),minmax(0,1fr))]', className)}
      style={{ '--camera-grid-columns': columns ?? cameraGridColumns(tiles.length) } as CSSProperties}
    >
      {tiles.map((tile, index) => <li key={isValidElement(tile) && tile.key !== null ? tile.key : `tile-${String(index)}`} className='min-w-0'>{tile}</li>)}
    </ul>
  )
}
