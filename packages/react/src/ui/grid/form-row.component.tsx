import type { ComponentProps, CSSProperties } from 'react'
import { cn } from '../../class-names'

/** Props of {@link FormRow}. */
export interface FormRowProps extends ComponentProps<'div'> {
  /** The smallest width of a field, as a CSS length. Narrower than this, the fields go one under the other. Default `10rem`. */
  minFieldWidth?: string
}

/**
 * A row of form fields side by side, such as a port and a unit number. The fields share the width equally and
 * line up at the top, so a hint or an error under one field does not move the others. When a field has less than
 * `minFieldWidth`, the fields wrap.
 *
 * @param props - `minFieldWidth` and any `div` props.
 * @returns The row.
 */
export function FormRow ({ minFieldWidth = '10rem', className, style, ...props }: FormRowProps) {
  return (
    <div
      data-slot='form-row'
      className={cn('grid grid-cols-[repeat(auto-fit,minmax(min(100%,var(--form-row-min)),1fr))] items-start gap-4', className)}
      style={{ '--form-row-min': minFieldWidth, ...style } as CSSProperties}
      {...props}
    />
  )
}
