import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { activeIndicatorClassName, useActiveIndicator } from '../active-indicator'
import { cn } from '../../class-names'

/** Props of {@link SegmentedControl}. */
export interface SegmentedControlProps extends Omit<ComponentProps<typeof RadioGroupPrimitive.Root>, 'orientation'> {
  /** Makes the control as wide as its container, with segments of equal width. */
  fitted?: boolean
}

/**
 * A segmented control: a set of options of which exactly one is on, such as a view switch (Day, Week, Month). A
 * raised thumb slides to the chosen segment. It is a radio group, so the arrow keys move the choice. Use a
 * {@link ToggleGroup} instead when the choice can be empty or when several segments can be on.
 *
 * @param props - `value` or `defaultValue`, `onValueChange`, `fitted` and any Radix RadioGroup root props.
 * @returns The control.
 */
export function SegmentedControl ({ className, fitted = false, children, ...props }: SegmentedControlProps) {
  const indicator = useActiveIndicator<HTMLDivElement>('[data-state=checked]')

  return (
    <RadioGroupPrimitive.Root
      ref={indicator}
      orientation='horizontal'
      data-slot='segmented-control'
      className={cn(
        'group/indicator relative inline-flex h-(--control-h) items-stretch gap-0.5 rounded-md bg-muted p-[3px]',
        fitted ? 'flex w-full *:flex-1' : 'w-fit',
        className,
      )}
      {...props}
    >
      <span aria-hidden='true' data-slot='segmented-control-thumb' className={cn(activeIndicatorClassName, 'rounded-sm bg-background shadow-xs')} />
      {children}
    </RadioGroupPrimitive.Root>
  )
}

/**
 * One segment of a {@link SegmentedControl}.
 *
 * @param props - The segment's `value` and any Radix RadioGroup item props.
 * @returns The segment.
 */
export function SegmentedControlItem ({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot='segmented-control-item'
      className={cn(
        // Layout: above the thumb, the text centred.
        'relative inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-sm px-3 [&_svg]:size-4',
        // Colour: muted until chosen.
        'text-[0.8125rem] font-medium text-muted-foreground hover:text-foreground data-[state=checked]:text-foreground',
        // States and motion.
        'outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        'transition-colors duration-150 motion-reduce:transition-none',
        className,
      )}
      {...props}
    />
  )
}
