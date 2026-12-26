import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../class-names'
import { Card } from '../ui'

/** Props of {@link DeviceTile}. */
export interface DeviceTileProps {
  /** The name of the device, such as "Living room lamp". */
  name:         string
  /** The state now, already formatted, such as "On · 60 %" or "21.5 °C". */
  state?:       ReactNode
  /** A lucide icon for the kind of device. */
  icon:         ReactNode
  /** True while the device is on or does something. The icon then takes the brand colours. */
  active?:      boolean
  /** True when the device does not answer. The tile fades, and `state` should say so, for example "Offline". */
  unavailable?: boolean
  /** One quick control at the end of the tile, such as a `Switch` or an icon button. It is apart from the link. */
  control?:     ReactNode
  /** The page of the device. With it, the icon and the text are one link. */
  href?:        string
  /** Props for the link element of a tile with `href`, such as `onClick` for a router. */
  linkProps?:   Omit<ComponentProps<'a'>, 'href' | 'children' | 'className'>
  /** Called when the person picks the tile. With it, and without `href`, the icon and the text are one button. */
  onSelect?:    () => void
  className?:   string
}

const mainClassName = 'flex min-w-0 flex-1 items-center gap-3 rounded-md p-1 text-start text-card-foreground no-underline'
const interactiveClassName = 'cursor-pointer outline-none transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none'

/**
 * A tile for one device or one thing of the home: an icon, the name, the state now and one quick control. The
 * icon and the text can be a link to the device's page or a button, and the control stays a separate element, so a
 * click on a switch never opens the page. Put the tiles in a `CardGrid`.
 *
 * @param props - Name, state, icon, `active`, `unavailable`, the control, and the link or the select handler.
 * @returns The tile.
 */
export function DeviceTile ({ name, state, icon, active = false, unavailable = false, control, href, linkProps, onSelect, className }: DeviceTileProps) {
  const content = (
    <>
      <span
        aria-hidden='true'
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-[10px] transition-colors duration-200 motion-reduce:transition-none [&_svg]:size-5',
          active && !unavailable ? 'bg-brand-soft text-brand-text' : 'bg-muted text-muted-foreground',
        )}
      >
        {icon}
      </span>
      <span className='flex min-w-0 flex-col'>
        <span data-slot='device-tile-name' className='truncate text-sm font-medium'>{name}</span>
        {state !== undefined && <span data-slot='device-tile-state' className='truncate text-[0.8125rem] text-muted-foreground tabular-nums'>{state}</span>}
      </span>
    </>
  )

  return (
    <Card
      data-slot='device-tile'
      data-active={active || undefined}
      data-unavailable={unavailable || undefined}
      className={cn('flex-row items-center gap-2 p-2', unavailable && 'border-dashed', className)}
    >
      {mainElement(content, unavailable, href, linkProps, onSelect)}
      {control !== undefined && <div data-slot='device-tile-control' className='flex shrink-0 items-center pe-1'>{control}</div>}
    </Card>
  )
}

/**
 * The icon and the text of a tile as a link, a button or plain content.
 *
 * @param content - The icon and the text.
 * @param unavailable - Whether the device does not answer, which fades the content.
 * @param href - The page of the device.
 * @param linkProps - Props for the link.
 * @param onSelect - The select handler.
 * @returns The element.
 */
function mainElement (content: ReactNode, unavailable: boolean, href: string | undefined, linkProps: DeviceTileProps['linkProps'], onSelect: (() => void) | undefined): ReactNode {
  const classes = cn(mainClassName, unavailable && 'opacity-60')
  if (href !== undefined) return <a href={href} className={cn(classes, interactiveClassName)} {...linkProps}>{content}</a>
  if (onSelect) return <button type='button' onClick={onSelect} className={cn(classes, interactiveClassName, 'border-0 bg-transparent font-[inherit]')}>{content}</button>

  return <div className={classes}>{content}</div>
}
