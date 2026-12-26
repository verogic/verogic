import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../class-names'

const gaps = { none: 'gap-0', xs: 'gap-1', sm: 'gap-2', md: 'gap-4', lg: 'gap-6' } as const
const aligns = { start: 'items-start', center: 'items-center', end: 'items-end', stretch: 'items-stretch' } as const
const justifies = { start: 'justify-start', center: 'justify-center', end: 'justify-end', between: 'justify-between' } as const

/** Props of {@link Stack}. */
export interface StackProps extends ComponentProps<'div'> {
  /** `column` puts the children one under the other (default). `row` puts them in a line that wraps. */
  direction?: 'column' | 'row'
  /** The space between the children: `none`, `xs` 4 px, `sm` 8 px, `md` 16 px (default) or `lg` 24 px. */
  gap?:       keyof typeof gaps
  /** How the children line up across the direction. Default `stretch` in a column and `center` in a row. */
  align?:     keyof typeof aligns
  /** How the children spread along the direction. Default `start`. */
  justify?:   keyof typeof justifies
  /** Renders the child element, such as a `form` or a `section`, in place of a `div`. */
  asChild?:   boolean
}

/**
 * Children in a column or a row with one gap, such as the fields of a form or the buttons under it. A row wraps
 * when it does not fit, so it never widens the page.
 *
 * @param props - `direction`, `gap`, `align`, `justify`, `asChild` and any `div` props.
 * @returns The stack.
 */
export function Stack ({ direction = 'column', gap = 'md', align, justify = 'start', asChild = false, className, ...props }: StackProps) {
  const Component = asChild ? Slot.Root : 'div'
  const row = direction === 'row'

  return (
    <Component
      data-slot='stack'
      data-direction={direction}
      className={cn('flex min-w-0', row ? 'flex-row flex-wrap' : 'flex-col', gaps[gap], aligns[align ?? (row ? 'center' : 'stretch')], justifies[justify], className)}
      {...props}
    />
  )
}
