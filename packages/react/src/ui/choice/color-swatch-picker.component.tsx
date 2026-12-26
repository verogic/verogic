import { Check } from 'lucide-react'
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../class-names'

/** One colour of a {@link ColorSwatchPicker}. */
export interface ColorSwatch {
  /** The colour as a CSS colour, such as `#ffd27a`. It is also the value of the option. */
  value: string
  /** The name of the colour, such as "Warm white". It names the option. */
  label: string
}

/** Props of {@link ColorSwatchPicker}. */
export interface ColorSwatchPickerProps extends Omit<ComponentProps<typeof RadioGroupPrimitive.Root>, 'children'> {
  /** The colours to choose from. */
  colors: readonly ColorSwatch[]
}

/**
 * A row of colour swatches of which one is chosen, such as the preset colours of a light. It is a radio group:
 * the arrow keys move between the colours. The chosen swatch has a ring and a check mark. Give it an `aria-label`.
 *
 * @param props - The colours and any Radix RadioGroup props (`value`, `defaultValue`, `onValueChange`).
 * @returns The picker.
 */
export function ColorSwatchPicker ({ colors, className, ...props }: ColorSwatchPickerProps) {
  return (
    <RadioGroupPrimitive.Root data-slot='color-swatch-picker' className={cn('flex flex-wrap gap-2', className)} {...props}>
      {colors.map((color) => (
        <RadioGroupPrimitive.Item
          key={color.value}
          value={color.value}
          aria-label={color.label}
          title={color.label}
          style={{ backgroundColor: color.value }}
          className={cn(
            'grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border border-foreground/15 outline-none transition-shadow duration-150 motion-reduce:transition-none',
            'focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50',
            'data-[state=checked]:ring-2 data-[state=checked]:ring-foreground data-[state=checked]:ring-offset-2 data-[state=checked]:ring-offset-background',
          )}
        >
          <RadioGroupPrimitive.Indicator>
            <Check aria-hidden='true' className='size-3.5 text-white mix-blend-difference' strokeWidth={3} />
          </RadioGroupPrimitive.Indicator>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  )
}
