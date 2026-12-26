import { Minus, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../class-names'
import { Button } from '../ui'
import { stepSetpoint } from './setpoint.algorithm'

/** Props of {@link SetpointControl}. */
export interface SetpointControlProps {
  /** What the value sets, such as "Target temperature". It names the group and the buttons. */
  label:           string
  /** The target value. */
  value:           number
  /** Called with the next value when the person presses minus or plus. */
  onValueChange:   (value: number) => void
  /** The lowest value. Default 5. */
  min?:            number
  /** The highest value. Default 35. */
  max?:            number
  /** The size of one step. Default 0.5. */
  step?:           number
  /** The unit after the value, such as "°C". */
  unit?:           string
  /** A line under the value, such as the reading now: "Now 20.5 °C". */
  current?:        ReactNode
  /** Turns a value into text. Default: as many decimals as the step has. */
  formatValue?:    (value: number) => string
  /** Turns the control off, for a device that does not answer. */
  disabled?:       boolean
  /** The name of the minus button, before the label. Default "Lower". */
  decrementLabel?: string
  /** The name of the plus button, before the label. Default "Raise". */
  incrementLabel?: string
  className?:      string
}

/**
 * A target value with a minus and a plus button, such as the temperature of a thermostat or the limit of a
 * charger. The value is large and the buttons are round, so it is easy to use at a glance. The value is announced
 * when it changes. A button is off at its limit.
 *
 * @param props - Label, value, change handler, limits, step, unit, the line under the value and the button names.
 * @returns The control.
 */
export function SetpointControl ({ label, value, onValueChange, min = 5, max = 35, step = 0.5, unit, current, formatValue, disabled = false, decrementLabel = 'Lower', incrementLabel = 'Raise', className }: SetpointControlProps) {
  const decimals = (String(step).split('.', 2)[1] ?? '').length
  const text = formatValue ? formatValue(value) : value.toFixed(decimals)

  return (
    <div data-slot='setpoint-control' role='group' aria-label={label} className={cn('flex items-center justify-center gap-4', disabled && 'opacity-60', className)}>
      <Button variant='outline' size='icon' className='rounded-full' aria-label={`${decrementLabel} ${label}`} disabled={disabled || value <= min} onClick={() => { onValueChange(stepSetpoint(value, -1, step, min, max)) }}>
        <Minus />
      </Button>
      <div className='flex min-w-24 flex-col items-center'>
        <output aria-live='polite' className='text-[2rem] leading-tight font-semibold tracking-tight tabular-nums'>
          {text}
          {unit && <span className='ms-1 text-base font-medium text-muted-foreground'>{unit}</span>}
        </output>
        {current !== undefined && <span className='text-[0.8125rem] text-muted-foreground tabular-nums'>{current}</span>}
      </div>
      <Button variant='outline' size='icon' className='rounded-full' aria-label={`${incrementLabel} ${label}`} disabled={disabled || value >= max} onClick={() => { onValueChange(stepSetpoint(value, 1, step, min, max)) }}>
        <Plus />
      </Button>
    </div>
  )
}
