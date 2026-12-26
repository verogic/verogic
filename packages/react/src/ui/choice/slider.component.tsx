import { Slider as SliderPrimitive } from 'radix-ui'
import { type ComponentProps, type CSSProperties, type ReactNode, useState } from 'react'
import { cn } from '../../class-names'

/** A mark on a {@link Slider} track: a value, with an optional label. */
export interface SliderMark {
  value:  number
  label?: ReactNode
}

/** Props of {@link Slider}. */
export interface SliderProps extends ComponentProps<typeof SliderPrimitive.Root> {
  /** Ticks on the track, such as the steps of a scale. A mark with a label shows the label beside the track. */
  marks?:          readonly (number | SliderMark)[]
  /** Shows the value above each thumb. */
  showValue?:      boolean
  /** Turns a value into text, for the value label and for assistive technology. Default `String`. */
  formatValue?:    (value: number) => string
  /** Classes for the track, such as a gradient for a scale of colours. */
  trackClassName?: string
  /** Hides the fill from the start to the thumb, for a scale where only the position has a meaning, such as a hue. */
  hideRange?:      boolean
}

/** Half the thumb size: Radix keeps the thumb inside the track, so the ends of the scale sit this far in. */
const THUMB_INSET = '0.5rem'

/**
 * The shadcn/ui Slider, with one thumb per value: give two values for a range. A value label stays inside the slider,
 * also at the ends of the scale. A click on the track, or within the
 * 32 px band around it, glides the thumb and the fill to that point; a drag follows the pointer at once. Give it an `aria-label` or label it with a
 * {@link Label}. `orientation='vertical'` stands it up; give its container a height.
 *
 * @param props - `marks`, `showValue`, `formatValue`, `trackClassName`, `hideRange` and any Radix Slider props.
 * @returns The slider.
 */
export function Slider ({ className, value, defaultValue, min = 0, max = 100, marks, showValue = false, formatValue = String, trackClassName, hideRange = false, onValueChange, onPointerDown, onPointerMove, onPointerUp, ...props }: SliderProps) {
  const [dragging, setDragging] = useState(false)
  const [own, setOwn] = useState(defaultValue ?? [min])
  const values = value ?? own
  const thumbLabel = props['aria-label']
  const vertical = props.orientation === 'vertical'
  const labelled = marks?.some((mark) => typeof mark === 'object' && mark.label !== undefined) ?? false

  return (
    <SliderPrimitive.Root
      data-slot='slider'
      value={value}
      defaultValue={defaultValue}
      min={min}
      max={max}
      data-dragging={dragging || undefined}
      onValueChange={(next) => { setOwn(next); onValueChange?.(next) }}
      onPointerDown={(event) => { setDragging(false); onPointerDown?.(event) }}
      onPointerMove={(event) => { if (event.buttons > 0) setDragging(true); onPointerMove?.(event) }}
      onPointerUp={(event) => { setDragging(false); onPointerUp?.(event) }}
      className={cn(
        'group/slider relative flex touch-none select-none items-center data-disabled:opacity-50',
        // A 32 px band takes the pointer, not only the 6 px track, so a click near the track moves the thumb.
        'cursor-pointer data-disabled:cursor-default data-[orientation=horizontal]:min-h-8 data-[orientation=vertical]:min-w-8',
        'data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-32 data-[orientation=vertical]:flex-col',
        // Room for the value labels above the thumbs and the mark labels beside the track.
        showValue && 'data-[orientation=horizontal]:mt-6',
        labelled && 'data-[orientation=horizontal]:mb-6 data-[orientation=vertical]:me-10',
        // The thumb's wrapper (positioned by Radix) and the fill glide unless the user is dragging.
        'not-data-dragging:[&>span:has([role=slider])]:transition-[left,right,bottom] not-data-dragging:[&>span:has([role=slider])]:duration-200 not-data-dragging:[&>span:has([role=slider])]:ease-emphasised',
        'motion-reduce:[&>span:has([role=slider])]:transition-none',
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className={cn('relative grow overflow-hidden rounded-full bg-muted data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5', trackClassName)}>
        <SliderPrimitive.Range
          className={cn(
            'absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full',
            hideRange && 'hidden',
            'transition-[left,right,top,bottom] duration-200 ease-emphasised group-data-dragging/slider:transition-none motion-reduce:transition-none',
          )}
        />
      </SliderPrimitive.Track>
      {marks && <SliderMarks marks={marks} min={min} max={max} vertical={vertical} />}
      {showValue && !vertical && <SliderValues values={values} min={min} max={max} formatValue={formatValue} />}
      {values.map((thumb, index) => (
        <SliderPrimitive.Thumb
          key={index}
          aria-label={thumbLabel}
          aria-valuetext={formatValue === String ? undefined : formatValue(thumb)}
          className='relative block size-4 cursor-grab rounded-full border border-primary bg-background shadow-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/25'
        >
          {showValue && vertical && (
            <span aria-hidden='true' data-slot='slider-value' className='pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap text-xs font-medium tabular-nums text-foreground'>
              {formatValue(thumb)}
            </span>
          )}
        </SliderPrimitive.Thumb>
      ))}
    </SliderPrimitive.Root>
  )
}

/**
 * The value labels of a horizontal {@link Slider}, in a layer as wide as the slider. Each label stands at its value's
 * share of the width and moves back by the same share of its own width: centred in the middle, flush with the start
 * at the lowest value and flush with the end at the highest. A long label therefore never reaches past the slider,
 * where a panel would cut it off.
 *
 * @param props - The values, the scale bounds and the text of each value.
 * @returns The labels layer.
 */
function SliderValues ({ values, min, max, formatValue }: { values: readonly number[], min: number, max: number, formatValue: (value: number) => string }) {
  const span = max - min || 1

  return (
    <span aria-hidden='true' data-slot='slider-values' className='pointer-events-none absolute inset-x-0 bottom-[calc(50%+0.875rem)]'>
      {values.map((value, index) => {
        const share = `${String(Math.min(100, Math.max(0, ((value - min) / span) * 100)))}%`

        return (
          <span
            key={index}
            data-slot='slider-value'
            className={cn(
              'absolute bottom-0 -translate-x-(--share) whitespace-nowrap text-xs font-medium tabular-nums text-foreground rtl:translate-x-(--share)',
              'transition-[inset-inline-start,translate] duration-200 ease-emphasised group-data-dragging/slider:transition-none motion-reduce:transition-none',
            )}
            style={{ 'insetInlineStart': share, '--share': share } as CSSProperties}
          >
            {formatValue(value)}
          </span>
        )
      })}
    </span>
  )
}

/**
 * Where a horizontal mark label sits: centred under its mark, or lined up with a track end for the first and last
 * marks, so those labels stay inside the slider.
 */
const MARK_LABEL_PLACE = {
  middle: 'top-3 -translate-x-1/2 rtl:translate-x-1/2',
  start:  'top-3 -start-2',
  end:    'top-3 -end-2',
} as const

/**
 * Tells whether a mark is at the start or the end of the scale.
 *
 * @param value - The mark's value.
 * @param min - The scale's lowest value.
 * @param max - The scale's highest value.
 * @returns `start`, `end` or `middle`.
 */
function edgeOf (value: number, min: number, max: number): keyof typeof MARK_LABEL_PLACE {
  if (value <= min) return 'start'
  if (value >= max) return 'end'

  return 'middle'
}

/**
 * The ticks and labels of a {@link Slider}, placed where the thumb stands at each value.
 *
 * @param props - The marks, the scale bounds and the orientation.
 * @returns The marks layer.
 */
function SliderMarks ({ marks, min, max, vertical }: { marks: readonly (number | SliderMark)[], min: number, max: number, vertical: boolean }) {
  const span = max - min || 1

  return (
    <span
      aria-hidden='true'
      data-slot='slider-marks'
      className='pointer-events-none absolute'
      style={vertical ? { insetBlock: THUMB_INSET, insetInlineStart: '50%' } : { insetInline: THUMB_INSET, top: '50%' }}
    >
      {marks.map((entry) => {
        const mark = typeof entry === 'number' ? { value: entry } : entry
        const share = `${String(((mark.value - min) / span) * 100)}%`

        return (
          <span key={mark.value} className='absolute' style={vertical ? { bottom: share } : { insetInlineStart: share }}>
            <span className='absolute size-1 -translate-1/2 rounded-full bg-muted-foreground/50 rtl:translate-x-1/2' />
            {mark.label !== undefined && (
              <span
                className={cn(
                  'absolute whitespace-nowrap text-xs text-muted-foreground',
                  vertical ? 'start-3 -translate-y-1/2' : MARK_LABEL_PLACE[edgeOf(mark.value, min, max)],
                )}
              >
                {mark.label}
              </span>
            )}
          </span>
        )
      })}
    </span>
  )
}
