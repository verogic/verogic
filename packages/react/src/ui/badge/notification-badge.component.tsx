import type { ComponentProps } from 'react'
import { cn } from '../../class-names'

/** Props of {@link NotificationBadge}. */
export interface NotificationBadgeProps extends ComponentProps<'span'> {
  /** The number to show, such as unread messages. */
  count?:    number
  /** The highest number to show. A higher count shows as `max+`. Default 99. */
  max?:      number
  /** Shows a dot without a number. */
  dot?:      boolean
  /** Shows the badge when `count` is 0. */
  showZero?: boolean
  /**
   * The text for screen readers, such as "3 unread messages". The badge itself is hidden from them, so also
   * put the count in the name of the button it marks.
   */
  label?:    string
}

const countClassName = [
  // Layout: a pill on the top-end corner of the child.
  'pointer-events-none absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1',
  // Type: small, bold digits of the same width.
  'text-[0.625rem] leading-none font-semibold tabular-nums',
  // Colour: the destructive fill, with a ring in the page colour that cuts it from the child.
  'bg-destructive text-destructive-foreground ring-2 ring-background',
  // Motion: the count zooms in when it shows or changes.
  'animate-zoom-in motion-reduce:animate-fade-in',
]

/**
 * Puts a count or a dot on the top-end corner of an icon button or an avatar, such as unread notifications.
 * It hides at 0, unless `showZero` is set.
 *
 * @param props - `count`, `max`, `dot`, `showZero`, `label`, the marked element as children, and any `span` props.
 * @returns The child with its badge.
 */
export function NotificationBadge ({ count = 0, max = 99, dot = false, showZero = false, label, className, children, ...props }: NotificationBadgeProps) {
  const visible = dot || count > 0 || showZero
  const text = count > max ? `${String(max)}+` : String(count)

  return (
    <span data-slot='notification-badge' className={cn('relative inline-flex', className)} {...props}>
      {children}
      {visible && (
        // A new key on each change makes the count pop in again, so people notice it.
        <span key={dot ? 'dot' : text} aria-hidden='true' data-slot='notification-count' className={cn(countClassName, dot && 'end-0 top-0 size-2.5 min-w-0 p-0')}>
          {dot ? null : text}
        </span>
      )}
      {visible && label && <span className='sr-only'>{label}</span>}
    </span>
  )
}
