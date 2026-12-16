import { X } from 'lucide-react'
import { Slot, Tabs as TabsPrimitive } from 'radix-ui'
import { type ComponentProps, createContext, use, type KeyboardEvent, type RefObject, type SyntheticEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { activeIndicatorClassName, useActiveIndicator } from '../active-indicator'
import { cn } from '../../class-names'

/** A copy of the content that a panel replaces: it grows, blurs and fades out over the new content. */
interface TabsGhost {
  node:     HTMLElement
  top:      number
  left:     number
  width:    number
  /** The edge (`start` or `end`) of the tab that closes, if it sits on a corner of the panel. */
  fromEdge: string | undefined
  /** The edge of the tab that opens, if it sits on a corner of the panel. */
  toEdge:   string | undefined
  /** Whether the list is vertical. */
  vertical: boolean
}

/** What a {@link Tabs} root tells its panels: the open tab, the height of the panel open before the last change, and the content it replaces. */
interface TabsMotion {
  active:        string | undefined
  fromHeightRef: RefObject<number | undefined>
  ghostRef:      RefObject<TabsGhost | undefined>
}

const TabsMotionContext = createContext<TabsMotion | null>(null)

/** The variant of the {@link TabsList} around a {@link TabsTrigger}. */
const TabsVariantContext = createContext<TabsVariant>('pill')

/**
 * The Tabs root. When the active tab changes, the old content grows, blurs and fades out while the new content grows
 * into focus in its place, with every list variant. The panel frame stays in place and grows or shrinks from the old
 * panel's height to the new one's in the same time. The first panel does not move. Reduced motion keeps panels still.
 * A controlled root changes when its `value` changes, so the parent can set it later, such as from the location hash.
 *
 * @param props - Radix Tabs root props. `orientation="vertical"` puts the list beside the panels.
 * @returns The tabs.
 */
export function Tabs ({ className, style, children, value, defaultValue, onValueChange, orientation = 'horizontal', ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  const rootRef = useRef<HTMLDivElement>(null)
  const currentRef = useRef(value ?? defaultValue)
  const [moved, setMoved] = useState(false)
  const fromHeightRef = useRef<number>(undefined)
  const ghostRef = useRef<TabsGhost>(undefined)
  const [active, setActive] = useState(value ?? defaultValue)

  const follow = useCallback((next: string) => {
    const root = rootRef.current
    const triggers = [...root?.querySelectorAll<HTMLElement>('[data-slot=tabs-trigger]') ?? []]
    const from = triggers.find((trigger) => trigger.dataset.value === currentRef.current)
    const to = triggers.find((trigger) => trigger.dataset.value === next)
    currentRef.current = next
    setActive(next)
    if (to) revealTab(to)
    if (!root || !from || !to || from === to) return
    // The old panel is the one the old tab controls. Radix can mark the new panel active before this runs.
    const old = root.ownerDocument.getElementById(from.getAttribute('aria-controls') ?? '')
    fromHeightRef.current = old?.offsetHeight
    const body = old?.querySelector<HTMLElement>(':scope > [data-slot=tabs-content-body]')
    // The old content grows past the panel and blurs out, while the new content grows into focus in its place.
    ghostRef.current = old && body ? { node: body.cloneNode(true) as HTMLElement, top: body.offsetTop, left: body.offsetLeft, width: body.offsetWidth, fromEdge: from.dataset.edge, toEdge: to.dataset.edge, vertical: orientation === 'vertical' } : undefined
    setMoved(true)
  }, [orientation])

  // A controlled change must read the old panel before React updates the page, so it runs during the render.
  if (value !== undefined && value !== currentRef.current) follow(value)

  return (
    <TabsPrimitive.Root
      ref={rootRef}
      data-slot='tabs'
      data-direction={moved ? 'z' : undefined}
      style={style}
      value={value}
      defaultValue={defaultValue}
      orientation={orientation}
      onValueChange={(next) => {
        // A controlled root follows when the new value arrives (above). The parent can set it later, as when it
        // keeps the tab in the location hash, and following here too would run the change twice, once backwards.
        if (value === undefined) follow(next)
        onValueChange?.(next)
      }}
      className={cn('group/tabs flex min-w-0 max-w-full gap-3 data-[orientation=horizontal]:flex-col has-[>[data-slot=tabs-list][data-variant=outline]]:gap-0', className)}
      {...props}
    >
      <TabsMotionContext value={{ active, fromHeightRef, ghostRef }}>{children}</TabsMotionContext>
    </TabsPrimitive.Root>
  )
}

/** The look of a {@link TabsList}. */
export type TabsVariant = 'pill' | 'underline' | 'outline'

/** Props of {@link TabsList}. */
export interface TabsListProps extends ComponentProps<typeof TabsPrimitive.List> {
  /**
   * `pill` switches views inside a panel. `underline` switches pages in a header, with a brand line under the
   * active tab. `outline` opens documents or records: the active tab is a raised card with a brand cap that joins
   * the panel below it.
   */
  variant?: TabsVariant
  /** Stretches the list to its container and shares the width equally between the tabs. */
  fitted?:  boolean
  /**
   * Folds an `outline` card up from the panel's line, with perspective, instead of growing it out of the line.
   * A vertical list always grows its cards. Other variants ignore it.
   */
  flap?:    boolean
}

const listVariantClassName: Record<TabsVariant, string> = {
  pill:      'gap-0.5 rounded-md bg-muted p-[3px]',
  underline: 'w-full gap-5 border-b data-[orientation=vertical]:w-auto data-[orientation=vertical]:gap-1 data-[orientation=vertical]:border-b-0 data-[orientation=vertical]:border-e',
  // The active card covers the panel's line by 1 px: the padding keeps that pixel inside the scrolling list.
  outline:   'z-1 -mb-px w-full gap-1 pb-px data-[orientation=vertical]:mb-0 data-[orientation=vertical]:w-auto data-[orientation=vertical]:pb-0',
}

const indicatorVariantClassName: Record<TabsVariant, string> = {
  pill:      'rounded-sm bg-background shadow-xs',
  underline: [
    'bg-brand group-data-[orientation=horizontal]/tabs-list:top-auto group-data-[orientation=horizontal]/tabs-list:-bottom-px group-data-[orientation=horizontal]/tabs-list:h-0.5',
    'group-data-[orientation=vertical]/tabs-list:left-auto group-data-[orientation=vertical]/tabs-list:-end-px group-data-[orientation=vertical]/tabs-list:w-0.5',
  ].join(' '),
  // Each outline tab draws its own card (see tokens/components.css), so the list has no sliding indicator.
  outline: 'hidden',
}

/**
 * Scrolls a horizontal tab list so that this tab is in view, without scrolling the page.
 * @param tab - The tab to show.
 */
function revealTab (tab: HTMLElement): void {
  const list = tab.parentElement
  if (!list || tab.dataset.orientation === 'vertical' || list.scrollWidth <= list.clientWidth) return
  const start = tab.offsetLeft
  const end = start + tab.offsetWidth
  if (start < list.scrollLeft) list.scrollLeft = start
  else if (end > list.scrollLeft + list.clientWidth) list.scrollLeft = end - list.clientWidth
}

/**
 * Marks which ends of a horizontal tab list hide tabs (`data-overflow` start, end or both), so the list
 * fades there, and shows the active tab when the list first lays out.
 * @param list - The tab list, or `null` before it mounts.
 */
function useTabsOverflow (list: HTMLDivElement | null): void {
  useEffect(() => {
    if (!list || list.dataset.orientation === 'vertical') return
    const active = list.querySelector<HTMLElement>(':scope > [data-slot=tabs-trigger][data-state=active]')
    if (active) revealTab(active)
    const tabs = [...list.querySelectorAll<HTMLElement>(':scope > [data-slot=tabs-trigger]')]
    const first = tabs[0]
    const last = tabs.at(-1)
    if (!first || !last || typeof IntersectionObserver !== 'function') return
    const hidden = { start: false, end: false }
    const seen = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const out = entry.intersectionRatio < 0.99
        if (entry.target === first) hidden.start = out
        if (entry.target === last) hidden.end = out
      }
      if (hidden.start && hidden.end) list.dataset.overflow = 'both'
      else if (hidden.start) list.dataset.overflow = 'start'
      else if (hidden.end) list.dataset.overflow = 'end'
      else delete list.dataset.overflow
    }, { root: list, threshold: [0.99, 1] })
    seen.observe(first)
    if (last !== first) seen.observe(last)

    return () => { seen.disconnect() }
  }, [list])
}

/** A horizontal list never widens the page: it scrolls on its own, with no scroll bar, and fades the end that hides tabs. */
const overflowClassName = [
  'data-[orientation=horizontal]:max-w-full data-[orientation=horizontal]:overflow-x-auto data-[orientation=horizontal]:overscroll-x-contain',
  '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden data-[orientation=horizontal]:[&>[data-slot=tabs-trigger]]:shrink-0',
  'data-[overflow=end]:[mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)]',
  'data-[overflow=start]:[mask-image:linear-gradient(to_left,black_calc(100%-2rem),transparent)]',
  'data-[overflow=both]:[mask-image:linear-gradient(to_right,transparent,black_2rem,black_calc(100%-2rem),transparent)]',
].join(' ')

/**
 * The row of {@link TabsTrigger}s, or the column in a vertical {@link Tabs}. One indicator slides to the active tab
 * and takes its size: the raised background of `pill` or the brand line of `underline`. An `outline` tab raises its
 * own card instead. A horizontal list that does not fit scrolls on its own and fades the end that hides tabs, so it
 * never widens the page, and it scrolls the active tab into view.
 *
 * @param props - `variant`, `fitted`, `flap` and Radix Tabs list props.
 * @returns The tab list.
 */
export function TabsList ({ className, variant = 'pill', fitted = false, flap = false, children, ...props }: TabsListProps) {
  const indicator = useActiveIndicator<HTMLDivElement>('[data-slot=tabs-trigger][data-state=active]')
  const [list, setList] = useState<HTMLDivElement | null>(null)
  const listRef = useCallback((node: HTMLDivElement | null) => {
    indicator(node)
    setList(node)
  }, [indicator])
  useTabsOverflow(list)

  return (
    <TabsPrimitive.List
      ref={listRef}
      data-slot='tabs-list'
      data-variant={variant}
      data-motion={flap ? 'flap' : 'raise'}
      className={cn(
        'group/tabs-list group/indicator relative inline-flex w-fit items-center data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
        listVariantClassName[variant],
        overflowClassName,
        fitted && 'w-full [&>[data-slot=tabs-trigger]]:flex-1',
        className,
      )}
      {...props}
    >
      <span aria-hidden='true' data-slot='tabs-indicator' className={cn(activeIndicatorClassName, indicatorVariantClassName[variant])} />
      <TabsVariantContext value={variant}>{children}</TabsVariantContext>
    </TabsPrimitive.List>
  )
}

/** Props of {@link TabsTrigger}. */
export interface TabsTriggerProps extends ComponentProps<typeof TabsPrimitive.Trigger> {
  /** A count beside the label, such as unread items. It turns brand on the active tab. */
  count?:      number
  /**
   * Makes the tab closable: a small cross shows on it, and the Delete key closes the focused tab. Move the
   * selection to another tab before you remove the active one.
   */
  onClose?:    () => void
  /** The name of the close action for assistive technology. Default `Close tab`. */
  closeLabel?: string
}

/**
 * Stops a press on the close cross from also selecting the tab under it.
 *
 * @param event - The pointer or mouse event on the cross.
 */
function holdEvent (event: SyntheticEvent): void {
  event.preventDefault()
  event.stopPropagation()
}

/**
 * One tab. It reads the list's variant and orientation, so it has neither of its own. With `asChild`, its one child
 * element (such as a router link) is the tab, and the count and the close cross go inside that element.
 *
 * @param props - `count`, `onClose`, `closeLabel` and Radix Tabs trigger props.
 * @returns The tab.
 */
export function TabsTrigger ({ className, count, onClose, closeLabel = 'Close tab', onKeyDown, children, value, ...props }: TabsTriggerProps) {
  const variant = use(TabsVariantContext)
  const edgeRef = useCallback((node: HTMLButtonElement | null) => {
    if (!node || variant !== 'outline') return
    const list = node.parentElement
    const vertical = node.dataset.orientation === 'vertical'
    const start = vertical ? node.offsetTop : node.offsetLeft
    const size = vertical ? node.offsetHeight : node.offsetWidth
    const listSize = (vertical ? list?.clientHeight : list?.clientWidth) ?? 0
    if (start <= 0) node.dataset.edge = 'start'
    else if (listSize > 0 && start + size >= listSize - 1) node.dataset.edge = 'end'
    else delete node.dataset.edge
  }, [variant])

  return (
    <TabsPrimitive.Trigger
      ref={edgeRef}
      data-slot='tabs-trigger'
      data-value={value}
      value={value}
      aria-keyshortcuts={onClose ? 'Delete' : undefined}
      aria-description={onClose ? `${closeLabel}: Delete` : undefined}
      onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(event)
        if (!(onClose && !event.defaultPrevented && event.key === 'Delete')) {
          return
        }

        event.preventDefault()
        onClose()
      }}
      className={cn(
        'group/tab relative inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap font-medium text-muted-foreground outline-none',
        'hover:text-foreground disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4',
        'transition-colors duration-150 data-[state=active]:text-foreground motion-reduce:transition-none',
        // Keyboard focus: a ring on a pill tab, a soft brand tint behind an underline tab, a gradient on an outline card.
        'group-data-[variant=pill]/tabs-list:focus-visible:ring-2 group-data-[variant=pill]/tabs-list:focus-visible:ring-ring group-data-[variant=underline]/tabs-list:focus-visible:bg-brand-soft',
        'group-data-[variant=pill]/tabs-list:h-[calc(var(--control-h)-6px)] group-data-[variant=pill]/tabs-list:rounded-sm group-data-[variant=pill]/tabs-list:px-3 group-data-[variant=pill]/tabs-list:text-[0.8125rem]',
        'group-data-[variant=underline]/tabs-list:rounded-sm group-data-[variant=underline]/tabs-list:py-2.5 group-data-[variant=underline]/tabs-list:text-sm',
        'group-data-[variant=underline]/tabs-list:data-[orientation=vertical]:justify-start group-data-[variant=underline]/tabs-list:data-[orientation=vertical]:px-3 group-data-[variant=underline]/tabs-list:data-[orientation=vertical]:py-2',
        'group-data-[variant=outline]/tabs-list:h-(--control-h) group-data-[variant=outline]/tabs-list:rounded-t-md group-data-[variant=outline]/tabs-list:px-3.5 group-data-[variant=outline]/tabs-list:text-sm group-data-[variant=outline]/tabs-list:data-[orientation=vertical]:justify-start',
        className,
      )}
      {...props}
    >
      {/* With asChild, the child (a router link) becomes the tab, and the count and the cross go inside it. */}
      <Slot.Slottable>{children}</Slot.Slottable>
      {count === undefined
        ? null
        : (
            <span data-slot='tabs-count' className='min-w-5 rounded-full bg-muted px-1.5 text-center text-[0.6875rem] leading-5 tabular-nums text-muted-foreground transition-colors group-data-[state=active]/tab:bg-brand-soft group-data-[state=active]/tab:text-brand-text'>
              {count}
            </span>
          )}
      {onClose
        ? (
      // The cross is a pointer shortcut only: the tab itself is the control, and Delete closes it from the keyboard.

            <span
              aria-hidden='true'
              data-slot='tabs-close'
              onPointerDown={holdEvent}
              onMouseDown={holdEvent}
              onClick={(event) => {
                holdEvent(event)
                onClose()
              }}
              className='-me-1 grid size-[18px] place-items-center rounded-sm opacity-50 transition-opacity hover:bg-muted hover:opacity-100 group-data-[state=active]/tab:opacity-80 [&_svg]:size-3'
            >
              <X />
            </span>
          )
        : null}
    </TabsPrimitive.Trigger>
  )
}

/** The corner radius properties of a panel frame: top left, top right, bottom right, bottom left. */
const cornerProperties = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'] as const

/**
 * Finds the panel corner that an edge tab sits on.
 *
 * @param edge - The edge of the tab, `start` or `end`, or undefined for a tab inside the list.
 * @param vertical - Whether the list is vertical.
 * @param rtl - Whether the text runs right to left.
 * @returns The index of the corner in {@link cornerProperties}, or undefined.
 */
function edgeCorner (edge: string | undefined, vertical: boolean, rtl: boolean): number | undefined {
  if (edge === 'start') return rtl ? 1 : 0
  if (edge !== 'end') return undefined
  if (vertical) return rtl ? 2 : 3

  return rtl ? 0 : 1
}

/**
 * Moves the corners of a new `outline` panel frame from where the old frame had them. Each tab has its own frame, so
 * the new frame would otherwise show its final corners at once. The corner under a rising edge tab squares fast, while
 * the tab grows from it. The corner under a sinking edge tab rounds only as the tab reaches the line.
 *
 * @param frame - The frame of the new panel.
 * @param ghost - The edges of the tabs that close and open.
 */
function easeCorners (frame: HTMLElement, ghost: TabsGhost): void {
  const style = getComputedStyle(frame)
  const rtl = style.direction === 'rtl'
  const radius = Math.max(...cornerProperties.map((property) => Number(style[property].replace('px', ''))))
  const closes = edgeCorner(ghost.fromEdge, ghost.vertical, rtl)
  const opens = edgeCorner(ghost.toEdge, ghost.vertical, rtl)
  if (radius === 0 || closes === opens) return
  const round = `${String(radius)}px`
  const ease = (index: number | undefined, from: string, to: string, timing: KeyframeAnimationOptions) => {
    const property = index === undefined ? undefined : cornerProperties[index]
    if (property) frame.animate([{ [property]: from }, { [property]: to }], timing)
  }
  ease(closes, '0px', round, { delay: 150, duration: 100, easing: 'ease-out', fill: 'backwards' })
  ease(opens, round, '0px', { duration: 80, easing: 'ease-out' })
}

/**
 * Shows the content that a panel replaced on top of the new content, then grows it to 110 %, blurs it and
 * fades it out, as the new content grows from 90 % into focus. The copy is inert and leaves the page when it ends.
 *
 * @param frame - The frame of the new panel.
 * @param ghost - The copy of the old content and its place in its own frame.
 */
function pushOut (frame: HTMLElement, ghost: TabsGhost): void {
  for (const old of frame.querySelectorAll('[data-slot=tabs-content-ghost]')) old.remove()
  const { node } = ghost
  node.dataset.slot = 'tabs-content-ghost'
  node.inert = true
  node.setAttribute('aria-hidden', 'true')
  Object.assign(node.style, { position: 'absolute', top: `${String(ghost.top)}px`, left: `${String(ghost.left)}px`, width: `${String(ghost.width)}px`, animation: 'none', pointerEvents: 'none' })
  frame.append(node)
  easeCorners(frame, ghost)
  const exit = node.animate([{ opacity: 1, scale: 1, filter: 'blur(0)' }, { opacity: 0, scale: 1.1, filter: 'blur(4px)' }], { duration: 250, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'forwards' })
  exit.addEventListener('finish', () => { node.remove() })
  exit.addEventListener('cancel', () => { node.remove() })
}

/** Props of {@link TabsContent}. */
export interface TabsContentProps extends ComponentProps<typeof TabsPrimitive.Content> {
  /** Classes for the content inside the panel: its layout, such as `flex flex-col gap-4`. `className` styles the frame. */
  bodyClassName?: string
}

/**
 * The panel of one tab. The panel itself (its frame, from `className`) stays in place and eases from the old panel's
 * height to its own. After a change, its content
 * grows into focus while the old content blurs out over it (see {@link Tabs}), clipped by the frame. With the `outline` list, the panel
 * joins the list with no gap, so give it a full border and rounded corners (`rounded-md border`): the open tab
 * rises out of its top line, and the panel corner under the first or last tab turns square while that tab is open.
 *
 * @param props - `bodyClassName` and Radix Tabs content props.
 * @returns The panel.
 */
export function TabsContent ({ className, bodyClassName, children, ...props }: TabsContentProps) {
  const motion = use(TabsMotionContext)
  const frameRef = useRef<HTMLDivElement>(null)
  const isActive = motion?.active === props.value

  // When this panel opens, it takes over the height of the panel it replaces, then eases to its own height together
  // with the content slide. Radix shows the panel a moment after the tab changes, so the panel waits for its first
  // real size; a ResizeObserver reports it after layout and before paint, so no frame shows the wrong height. The
  // animation sets min-height and max-height, which a flex layout respects where it ignores height. Web Animations
  // work in every browser and need no height: auto keyword.
  useLayoutEffect(() => {
    const frame = frameRef.current
    const from = motion?.fromHeightRef.current
    if (!isActive || !frame || !motion || from === undefined) return
    motion.fromHeightRef.current = undefined
    if (typeof frame.animate !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ghost = motion.ghostRef.current
    motion.ghostRef.current = undefined

    function grow (to: number): void {
      if (frame && ghost) pushOut(frame, ghost)
      if (frame && Math.abs(to - (from ?? to)) >= 1) frame.animate(
        [{ minHeight: `${String(from)}px`, maxHeight: `${String(from)}px` }, { minHeight: `${String(to)}px`, maxHeight: `${String(to)}px` }],
        { duration: 250, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
      )
    }

    if (frame.offsetHeight > 0) {
      grow(frame.offsetHeight)

      return
    }
    const sizes = new ResizeObserver(() => {
      if (frame.offsetHeight === 0) return
      sizes.disconnect()
      grow(frame.offsetHeight)
    })
    sizes.observe(frame)

    return () => { sizes.disconnect() }
  }, [isActive, motion])

  return (
    <TabsPrimitive.Content
      ref={frameRef} data-slot='tabs-content' className={cn(
        'relative min-w-0 flex-1 overflow-clip outline-none',
        // The tab on a rounded corner of the panel joins it there, so that corner turns square while the tab is open.
        'group-has-[[data-variant=outline]>[data-state=active][data-edge=start]]/tabs:rounded-ss-none',
        'group-data-[orientation=horizontal]/tabs:group-has-[[data-variant=outline]>[data-state=active][data-edge=end]]/tabs:rounded-se-none',
        'group-data-[orientation=vertical]/tabs:group-has-[[data-variant=outline]>[data-state=active][data-edge=end]]/tabs:rounded-es-none',
        className,
      )} {...props}
    >
      <div
        data-slot='tabs-content-body'
        className={cn(
          'group-data-[direction=z]/tabs:animate-tab-in-z motion-reduce:animate-none',
          bodyClassName,
        )}
      >
        {children}
      </div>
    </TabsPrimitive.Content>
  )
}
