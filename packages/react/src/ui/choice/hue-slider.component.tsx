import { Slider, type SliderProps } from './slider.component'

/** Props of {@link HueSlider}. */
export interface HueSliderProps extends Omit<SliderProps, 'value' | 'defaultValue' | 'onValueChange' | 'onValueCommit' | 'min' | 'max' | 'trackClassName' | 'hideRange' | 'marks'> {
  /** The hue, in degrees on the colour wheel, from 0 to 360, for a controlled slider. */
  value?:         number
  /** The first hue, for an uncontrolled slider. Default 0. */
  defaultValue?:  number
  /** Called with the hue while the thumb moves. */
  onValueChange?: (hue: number) => void
  /** Called with the hue when the person lets the thumb go. Send the colour to a device here. */
  onValueCommit?: (hue: number) => void
}

/**
 * A slider over the colour wheel, for the colour of a light. The track shows the hues in order and the thumb has
 * no fill behind it. The value is the hue in degrees; an app turns it into the colour format of its device.
 * Give it an `aria-label`.
 *
 * @param props - `value` or `defaultValue`, `onValueChange`, `onValueCommit` and any {@link Slider} props.
 * @returns The slider.
 */
export function HueSlider ({ value, defaultValue = 0, onValueChange, onValueCommit, formatValue = (hue) => `${String(Math.round(hue))}°`, className, ...props }: HueSliderProps) {
  return (
    <Slider
      data-slot='hue-slider'
      min={0}
      max={360}
      value={value === undefined ? undefined : [value]}
      defaultValue={value === undefined ? [defaultValue] : undefined}
      onValueChange={([hue = 0]) => onValueChange?.(hue)}
      onValueCommit={([hue = 0]) => onValueCommit?.(hue)}
      formatValue={formatValue}
      hideRange
      trackClassName='bg-[linear-gradient(to_right,hsl(0_90%_55%),hsl(60_90%_50%),hsl(120_70%_45%),hsl(180_80%_45%),hsl(240_85%_60%),hsl(300_80%_55%),hsl(360_90%_55%))] rtl:bg-[linear-gradient(to_left,hsl(0_90%_55%),hsl(60_90%_50%),hsl(120_70%_45%),hsl(180_80%_45%),hsl(240_85%_60%),hsl(300_80%_55%),hsl(360_90%_55%))]'
      className={className}
      {...props}
    />
  )
}
