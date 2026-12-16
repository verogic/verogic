import { X } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '../../class-names'

/** Props of {@link Tag}. */
export interface TagProps extends ComponentProps<'span'> {
  /** Shows a cross that calls this. Without it the tag cannot be removed. */
  onRemove?:    () => void
  /** The accessible name of the cross, such as "Remove ana@pargic.com". Default "Remove". */
  removeLabel?: string
  /** Marks the tag that the next Backspace removes. */
  highlighted?: boolean
}

/**
 * One value in a {@link TagsInput} or a multiple {@link Combobox}: a brand-tinted chip that grows in when added,
 * with a cross to remove it.
 *
 * @param props - `onRemove`, `removeLabel`, `highlighted` and any `span` props.
 * @returns The tag.
 */
export function Tag ({ className, children, onRemove, removeLabel = 'Remove', highlighted = false, ...props }: TagProps) {
  return (
    <span
      data-slot='tag'
      data-highlighted={highlighted || undefined}
      className={cn(
        'inline-flex h-6 max-w-full items-center gap-0.5 rounded-sm bg-brand-soft ps-2 text-[0.8125rem] font-medium text-brand-text animate-zoom-in motion-reduce:animate-none',
        'data-highlighted:ring-2 data-highlighted:ring-brand',
        onRemove ? 'pe-0.5' : 'pe-2',
        className,
      )}
      {...props}
    >
      <span className='truncate'>{children}</span>
      {onRemove
        ? (
            <button type='button' aria-label={removeLabel} onClick={onRemove} className='grid size-5 shrink-0 cursor-pointer place-items-center rounded-[3px] outline-none hover:bg-brand/15 focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3'>
              <X aria-hidden='true' />
            </button>
          )
        : null}
    </span>
  )
}
