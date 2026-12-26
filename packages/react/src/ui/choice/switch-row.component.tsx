import { type ComponentProps, type ReactNode, useId } from 'react'
import { cn } from '../../class-names'
import { Switch } from './switch.component'

/** Props of {@link SwitchRow}. */
export interface SwitchRowProps extends Omit<ComponentProps<typeof Switch>, 'children'> {
  /** What the switch turns on, such as "Energy". It names the switch. */
  label:        ReactNode
  /** One or two sentences on what on and off mean. It describes the switch for assistive technology. */
  description?: ReactNode
  /** An icon before the text. */
  icon?:        ReactNode
}

/**
 * A setting with a switch: an optional icon, a label and an explanation at the start, and the switch at the end.
 * A click on the label flips the switch. Put the rows in a `List` with dividers or in a `Stack`.
 *
 * @param props - `label`, `description`, `icon` and any {@link Switch} props.
 * @returns The row.
 */
export function SwitchRow ({ label, description, icon, id, className, disabled, ...props }: SwitchRowProps) {
  const autoId = useId()
  const switchId = id ?? autoId
  const descriptionId = description ? `${switchId}-description` : undefined

  return (
    <div data-slot='switch-row' data-disabled={disabled || undefined} className={cn('flex items-center gap-3 py-3', className)}>
      {icon && <span aria-hidden='true' className='flex shrink-0 text-muted-foreground [&_svg]:size-[18px]'>{icon}</span>}
      <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <label htmlFor={switchId} className={cn('cursor-pointer text-sm font-medium', disabled && 'cursor-not-allowed opacity-50')}>{label}</label>
        {description && <p id={descriptionId} className='m-0 text-[0.8125rem] text-muted-foreground'>{description}</p>}
      </div>
      <Switch id={switchId} aria-describedby={descriptionId} disabled={disabled} {...props} />
    </div>
  )
}
