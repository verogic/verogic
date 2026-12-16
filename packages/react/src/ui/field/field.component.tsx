import { type ReactNode, useId } from 'react'
import { cn } from '../../class-names'
import { FieldControlContext } from './field-control.hook'
import { Label } from './label.component'

/** Props of {@link Field}. */
export interface FieldProps {
  /** The visible label. */
  label:        ReactNode
  /** Helper copy under the control. */
  hint?:        ReactNode
  /** An error under the control. It marks the control invalid and replaces nothing: the hint stays. */
  error?:       ReactNode
  /** The control's id. A stable id is made when it is not given. */
  id?:          string
  /** The control: an Input, Textarea or SelectTrigger, which wire themselves to the field. */
  children:     ReactNode
  /**
   * `vertical` (default) puts the label above the control. `horizontal` puts the label at the start and the control
   * at the end of one line, both centred on it, for short controls such as a number input, a select, a time input or
   * a switch. The label takes the free space (at least 40 %) and wraps; the control keeps its natural width, or the width its own
   * `className` gives (for example `w-40` on an Input). When both do not fit on one line (a narrow screen or a large
   * text size), the control moves under the label, at the end, and never widens the page. The hint and the error go
   * under both, across the full width.
   */
  orientation?: 'vertical' | 'horizontal'
  className?:   string
}

/**
 * A labelled form field: label, control, hint and error, with the ARIA wiring done for the control. The label sits
 * above the control, or beside it with `orientation='horizontal'`; the wiring is the same in both.
 *
 * @param props - Label, hint, error, optional id, orientation and the control.
 * @returns The field.
 */
export function Field ({ label, hint, error, id, orientation = 'vertical', children, className }: FieldProps) {
  const autoId = useId()
  const controlId = id ?? autoId
  const hintId = hint ? `${controlId}-hint` : ''
  const errorId = error ? `${controlId}-error` : ''
  const describedBy = [hintId, errorId].filter(Boolean).join(' ')
  const horizontal = orientation === 'horizontal'

  return (
    <FieldControlContext value={{ id: controlId, describedBy, invalid: Boolean(error), labelId: `${controlId}-label` }}>
      <div
        data-slot='field'
        data-orientation={orientation}
        className={cn(horizontal ? 'flex flex-wrap items-center gap-x-3 gap-y-1.5' : 'flex flex-col gap-1.5', className)}
      >
        <Label id={`${controlId}-label`} htmlFor={controlId} className={horizontal ? 'min-w-0 flex-[1_1_40%] leading-snug' : undefined}>{label}</Label>
        {horizontal ? <div data-slot='field-control' className='ms-auto flex max-w-full min-w-0 justify-end'>{children}</div> : children}
        {hint && <p id={hintId} className={cn('m-0 text-xs text-muted-foreground', horizontal && 'basis-full')}>{hint}</p>}
        {error && <p id={errorId} className={cn('m-0 text-xs text-destructive', horizontal && 'basis-full')}>{error}</p>}
      </div>
    </FieldControlContext>
  )
}
