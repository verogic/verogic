import { Slot } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../class-names'

/** Props of {@link List}. */
export interface ListProps extends ComponentProps<'ul'> {
  /** Draws a line between the items. */
  dividers?: boolean
}

/**
 * A list of items with an icon or avatar, a title, a description and an end slot, like a settings list or a list
 * of people. Put {@link ListItem} elements in it.
 *
 * @param props - `dividers` and any `ul` props.
 * @returns The list.
 */
export function List ({ dividers = false, className, ...props }: ListProps) {
  return <ul data-slot='list' className={cn('m-0 flex list-none flex-col p-0', dividers && 'divide-y divide-border', className)} {...props} />
}

/** Props of {@link ListItem}. */
export interface ListItemProps extends Omit<ComponentProps<'li'>, 'title'> {
  /** The title of the item. */
  title:        ReactNode
  /** A second line under the title. */
  description?: ReactNode
  /** An icon or an avatar before the text. */
  start?:       ReactNode
  /** Meta text or actions after the text, such as a time, a badge or a menu button. */
  end?:         ReactNode
  /**
   * Makes the row the single child element, such as a link or a button, so the whole row is interactive.
   * The child gets the row content. Do not put interactive elements in `end` then.
   */
  asChild?:     boolean
}

const rowClassName = [
  // Layout: the start slot, the text and the end slot in one line.
  'flex w-full min-w-0 items-center gap-3 px-3 py-2.5 text-start text-sm',
  // Colour: links and buttons keep the text colour.
  'text-foreground no-underline',
]

const interactiveClassName = [
  // States: hover, keyboard focus and disabled.
  'cursor-pointer rounded-md outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring',
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
  // Motion: no colour transition for people who ask for less motion.
  'motion-reduce:transition-none',
]

/**
 * One item of a {@link List}.
 *
 * @param props - `title`, `description`, `start`, `end`, `asChild` and any `li` props.
 * @returns The list item.
 */
export function ListItem ({ title, description, start, end, asChild = false, className, children, ...props }: ListItemProps) {
  const content = (
    <>
      {start && <span data-slot='list-item-start' className='flex shrink-0 items-center text-muted-foreground [&_svg]:size-[18px]'>{start}</span>}
      <span className='flex min-w-0 flex-1 flex-col'>
        <span data-slot='list-item-title' className='truncate font-medium'>{title}</span>
        {description && <span data-slot='list-item-description' className='truncate text-[0.8125rem] text-muted-foreground'>{description}</span>}
      </span>
      {end && <span data-slot='list-item-end' className='flex shrink-0 items-center gap-1 text-[0.8125rem] text-muted-foreground'>{end}</span>}
    </>
  )

  return (
    <li data-slot='list-item' className={cn('flex', className)} {...props}>
      {asChild
        ? <Slot.Root className={cn(rowClassName, interactiveClassName)}><Slot.Slottable>{children}</Slot.Slottable>{content}</Slot.Root>
        : <div className={cn(rowClassName)}>{content}</div>}
    </li>
  )
}
