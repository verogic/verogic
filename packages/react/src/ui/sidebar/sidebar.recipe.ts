/**
 * A label beside an icon, after pargic's sidebar: while the sidebar narrows, the label keeps its width, slides 12 px
 * to the right and fades as the edge covers it; while it widens, it waits for the room to open, then slides back and
 * fades in. The icon never moves. In a SidebarSheet the labels slide in the same way when the sheet opens.
 */
export const fadingLabelClassName = [
  'min-w-0 truncate whitespace-nowrap transition-[translate,opacity] duration-150 ease-out [transition-delay:60ms,60ms] motion-reduce:transition-none',
  // Collapsed, the label must not shrink with its row, or it is cut to an ellipsis and vanishes instead of sliding.
  'group-data-[collapsed]/sidebar:shrink-0 group-data-[collapsed]/sidebar:translate-x-3 group-data-[collapsed]/sidebar:opacity-0 group-data-[collapsed]/sidebar:[transition-delay:0ms]',
  'in-data-[slot=sidebar-sheet]:animate-sidebar-label-in motion-reduce:in-data-[slot=sidebar-sheet]:animate-none',
].join(' ')

/** A row of a `nav` sidebar: a 36 px link or button with a 16 px icon, the accent colours when current. */
/**
 * A line at the foot of a sidebar, such as the version: while the sidebar narrows, it fades and slides down, and its
 * height closes, so the parts above it slide down into its place. While the sidebar widens, it opens again.
 */
export const sidebarNoteClassName = [
  'grid grid-rows-[1fr] transition-[grid-template-rows,opacity,translate,margin] duration-200 ease-out motion-reduce:transition-none',
  'group-data-[collapsed]/sidebar:-mt-2 group-data-[collapsed]/sidebar:translate-y-2 group-data-[collapsed]/sidebar:grid-rows-[0fr] group-data-[collapsed]/sidebar:opacity-0',
].join(' ')

export const navRowClassName = [
  'flex h-9 w-full shrink-0 cursor-pointer items-center gap-3 rounded-md px-3 text-[0.8438rem] font-medium text-muted-foreground no-underline outline-none transition-colors duration-150 motion-reduce:transition-none',
  'hover:bg-sidebar-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring [&_svg]:size-4 [&_svg]:shrink-0',
  'aria-[current]:bg-brand-soft aria-[current]:text-brand-text',
].join(' ')

/** The product name, written down the collapsed panel. It shows only while the sidebar is collapsed. */
export const collapsedLabelClassName = [
  // Layout: centred at the bottom, written top to bottom.
  'pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 [writing-mode:vertical-rl]',
  // Type and colour.
  'text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase',
  // Motion: it fades in after the panel collapses.
  'opacity-0 transition-opacity duration-150 group-data-[collapsed]/sidebar:opacity-100 group-data-[collapsed]/sidebar:delay-100 motion-reduce:transition-none',
].join(' ')
