import { type ReactNode, useCallback, useEffect, useRef } from 'react'
import type { LayoutChangedMeta, PanelImperativeHandle } from 'react-resizable-panels'
import { cn } from '../class-names'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '../ui'

/** Props of {@link SplitView}. */
export interface SplitViewProps {
  /** The list (master) pane, at the start. */
  list:              ReactNode
  /** The detail pane, at the end. It takes the width the list does not use. */
  detail:            ReactNode
  /** The accessible name of the list pane, such as `Situations`. */
  listLabel:         string
  /** The accessible name of the detail pane, such as `Situation`. */
  detailLabel:       string
  /** The narrowest width of the list, in pixels. Default 280. */
  listMinSize?:      number
  /**
   * The width of the list when the view opens, in pixels. Default 352. Give the width that
   * {@link SplitViewProps.onListSizeChange} reported last to open the view as the user left it.
   */
  listDefaultSize?:  number
  /** The narrowest width of the detail, in pixels. Default 360. */
  detailMinSize?:    number
  /**
   * Called with the new list width, in whole pixels, when the user stops a resize with the pointer or the keyboard.
   * It is not called when the view opens or when the window changes size.
   */
  onListSizeChange?: (size: number) => void
  /**
   * Gives each pane's whole height to its content, with no padding and no scroll of its own. Use it when the content
   * lays out and scrolls itself, such as an Inspector with a footer, or a list with a filter on top and an
   * action at the foot. Default `false`: each pane scrolls on its own, with its own padding.
   */
  flush?:            boolean
  className?:        string
}

/**
 * The master-detail pattern of an app page: a list and a detail side by side, with a handle between them to change
 * the width. Each pane scrolls on its own, with its own padding, and the page header stays in place. With `flush`,
 * each pane gives its whole height to its content, which scrolls itself.
 *
 * Put it as the only child of an {@link AppShellBody}. The body then stops its own scroll and padding, and the view
 * fills the space under the {@link AppShellHeader}. A loading or empty state in the same body keeps the padding.
 *
 * ```tsx
 * <AppShellHeader><PageHeader title='Situations' actions={<CheckNow />} /></AppShellHeader>
 * <AppShellBody>
 *   <SplitView listLabel='Situations' detailLabel='Situation' list={…} detail={…}
 *     listDefaultSize={saved ?? 352} onListSizeChange={save} />
 * </AppShellBody>
 * ```
 *
 * @param props - The two panes, their names, the sizes, `flush` and the resize callback.
 * @returns The split view.
 */
export function SplitView ({ list, detail, listLabel, detailLabel, listMinSize = 280, listDefaultSize = 352, detailMinSize = 360, onListSizeChange, flush = false, className }: SplitViewProps) {
  const listPanelRef = useRef<PanelImperativeHandle | null>(null)
  const reportedRef = useRef<number | undefined>(undefined)
  const frameRef = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frameRef.current), [])
  // The group calls back before the panel has its new size, so read the size one frame later.
  const changed = useCallback((_layout: unknown, meta: LayoutChangedMeta) => {
    if (!onListSizeChange || !meta.isUserInteraction) return
    cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(() => {
      const panel = listPanelRef.current
      if (!panel) return
      const width = Math.round(panel.getSize().inPixels)
      if (width === reportedRef.current) return
      reportedRef.current = width
      onListSizeChange(width)
    })
  }, [onListSizeChange])

  // A flush pane does not scroll: its content fills it and scrolls itself.
  const paneClass = flush ? 'flex flex-col' : 'p-6 [scrollbar-gutter:stable]'
  const paneStyle = flush ? { overflow: 'hidden' } : undefined
  const sectionClass = flush ? 'flex min-h-0 flex-1 flex-col' : 'flex flex-col gap-5'

  return (
    <div data-slot='split-view' data-flush={flush || undefined} className={cn('flex min-h-0 min-w-0 flex-1', className)}>
      <ResizablePanelGroup orientation='horizontal' onLayoutChanged={changed}>
        <ResizablePanel id='list' panelRef={listPanelRef} minSize={listMinSize} defaultSize={listDefaultSize} className={paneClass} style={paneStyle}>
          <section data-slot='split-view-list' aria-label={listLabel} className={sectionClass}>{list}</section>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel id='detail' minSize={detailMinSize} className={paneClass} style={paneStyle}>
          <section data-slot='split-view-detail' aria-label={detailLabel} className={sectionClass}>{detail}</section>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
