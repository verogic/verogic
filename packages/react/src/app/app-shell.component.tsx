import { Search } from 'lucide-react'
import { type ReactNode, useCallback, useState } from 'react'
import { cn } from '../class-names'
import { ProductSwitcher, SidebarBrand } from '../product'
import type { Product } from '../tokens'
import {
  Avatar,
  AvatarFallback,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  fadingLabelClassName,
  Kbd,
  Sidebar,
  SidebarCollapseButton,
  SidebarContent,
  SidebarFooter,
  SidebarNote,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarSheet,
} from '../ui'
import { useCommandShortcut, useCommandShortcutLabel } from './command-shortcut.hook'

/** An entry of the app sidebar. */
export interface AppNavItem {
  label:    string
  href:     string
  /** A 16 px lucide icon. */
  icon:     ReactNode
  /** A count badge, such as the number of recipes. */
  count?:   number
  /** True for the page the user is on. */
  current?: boolean
}

/** A command of the palette. */
export interface AppCommand {
  label:    string
  group:    string
  onSelect: () => void
}

/**
 * The page area. It scrolls with padding by default. When the page renders an {@link AppShellBody}, the area stops
 * scrolling and lays the parts out, so an {@link AppShellHeader} stays in place and only the body scrolls.
 */
const pageClassName = [
  'flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-6 [scrollbar-gutter:stable] [&>*]:shrink-0',
  'has-[>[data-slot=app-shell-body]]:gap-0 has-[>[data-slot=app-shell-body]]:overflow-hidden has-[>[data-slot=app-shell-body]]:p-0',
].join(' ')

/**
 * The content column under a translucent top bar: `--app-top-bar-height` is the bar's height, or 0 where the bar is
 * hidden. The page adds it to its top padding and scroll padding, so its first line and anchor targets start under
 * the bar. A page with an {@link AppShellBody} has no padding, so it starts under the bar and the body scrolls there.
 */
const translucentColumnClassName = [
  '[--app-top-bar-height:3.5rem]',
  '[&>[data-slot=app-shell-page]]:pt-[calc(var(--app-top-bar-height)+1.5rem)] [&>[data-slot=app-shell-page]]:scroll-pt-(--app-top-bar-height)',
  '[&>[data-slot=app-shell-page]]:has-[>[data-slot=app-shell-body]]:pt-(--app-top-bar-height)',
].join(' ')

/** Props of {@link AppShellHeader} and {@link AppShellBody}. */
export interface AppShellPartProps {
  children:   ReactNode
  className?: string
}

/**
 * The optional pinned top of a page in an {@link AppShell}, such as a {@link PageHeader} with its actions. It does
 * not scroll. Render it beside an {@link AppShellBody}, as a direct child of the page (a fragment is fine).
 *
 * @param props - The header content.
 * @returns The header area.
 */
export function AppShellHeader ({ children, className }: AppShellPartProps) {
  return <div data-slot='app-shell-header' className={cn('shrink-0 border-b px-6 py-4', className)}>{children}</div>
}

/**
 * The body scrolls with padding. When it holds a {@link SplitView}, it stops its own scroll and padding, so each pane
 * of the view scrolls on its own and the view fills the body.
 */
const bodyClassName = [
  'flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-6 [scrollbar-gutter:stable] [&>*]:shrink-0',
  'has-[>[data-slot=split-view]]:gap-0 has-[>[data-slot=split-view]]:overflow-hidden has-[>[data-slot=split-view]]:p-0',
].join(' ')

/**
 * The scrolling content of a page in an {@link AppShell}. With it, the page area stops scrolling as a whole, so an
 * {@link AppShellHeader} above it and the shell's status bar below it stay in view. With a {@link SplitView} as its
 * child, the body does not scroll: each pane of the view scrolls on its own.
 *
 * @param props - The content.
 * @returns The scrolling area.
 */
export function AppShellBody ({ children, className }: AppShellPartProps) {
  return <div data-slot='app-shell-body' className={cn(bodyClassName, className)}>{children}</div>
}

/** Props of {@link AppShell}. */
export interface AppShellProps {
  /** The product, for the switcher or the brand. Theme the accent with ThemeRoot or `<html data-product>`. */
  product:             Product
  /**
   * The top of the sidebar: `switcher` (default) is the product switcher of a portal; `logo` is the product's
   * symbol and name, for a single-product app. With `logo` the symbol is the collapse button, and a collapsed
   * sidebar shows the symbol only.
   */
  brand?:              'switcher' | 'logo'
  workspace?:          string
  onProductChange?:    (product: Product) => void
  /** The main sidebar entries. */
  nav:                 readonly AppNavItem[]
  /** A titled second group, such as Workspace settings. */
  secondaryNav?:       { title: string, items: readonly AppNavItem[] }
  /**
   * Entries at the bottom of the sidebar, under a line, such as Settings and Account. They stay at the bottom when the
   * main entries are few.
   */
  footerNav?:          readonly AppNavItem[]
  /** A card at the bottom of the sidebar, such as plan usage. */
  sidebarFooter?:      ReactNode
  /**
   * A short line under the user and the collapse button, such as the version. On collapse it fades and slides down,
   * and the parts above it slide down into its place.
   */
  sidebarNote?:        ReactNode
  /** The signed-in user. */
  user?:               { name: string, role?: string, initials: string }
  /** The breadcrumb at the start of the top bar. */
  breadcrumb?:         ReactNode
  /**
   * Icon buttons at the end of the top bar. Without `topActions` and `breadcrumb`, the top bar shows only below
   * the md breakpoint, where it holds the button that opens the sidebar.
   */
  topActions?:         ReactNode
  /**
   * A 40 px bar at the bottom of the content column, beside the sidebar, such as a capture state, a device and the
   * last sync. It stays in place: only the page above it scrolls.
   */
  statusBar?:          ReactNode
  /** The commands of the palette, opened with ⌘K or Ctrl+K. Without commands, the search button and shortcut are hidden. */
  commands?:           readonly AppCommand[]
  /**
   * Glass for the top bar: the background token at 70 % (`--glass-bar-opacity`), blurred by 10 px
   * (`--glass-bar-blur`) behind, and solid where the browser has no backdrop-filter. Default false. The bar then floats over the page, and the page scrolls under it:
   * the shell adds the bar's height to the page's top padding, so the page needs no padding of its own. With an
   * {@link AppShellBody}, the header and body start under the bar instead, because the body scrolls on its own.
   */
  translucentTopBar?:  boolean
  /** The placeholder of the palette's search field. Default: "Type a command or search…". */
  commandPlaceholder?: string
  /** The text the palette shows when no command matches. Default: "No results.". */
  commandEmpty?:       ReactNode
  /** The page. */
  children:            ReactNode
  className?:          string
}

/**
 * The AppShell pattern of a web portal: the `nav` Sidebar with the product switcher (or, with `brand='logo'`, the
 * product's symbol as the collapse button), search, navigation, a footer
 * card and the user, beside a top bar and the page. The sidebar collapses to its icons; on a phone it opens in a
 * sheet from the top bar. ⌘K or Ctrl+K opens the command palette; the search shows the one for the user's system.
 *
 * @param props - Product, navigation (main, titled second group, and bottom `footerNav`), user, top bar and its glass switch, commands with their palette texts, and the page.
 * @returns The shell.
 */
export function AppShell ({ product, brand = 'switcher', workspace, onProductChange, nav, secondaryNav, footerNav, sidebarFooter, sidebarNote, user, breadcrumb, topActions, statusBar, translucentTopBar = false, commands, commandPlaceholder = 'Type a command or search…', commandEmpty = 'No results.', children, className }: AppShellProps) {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const openPalette = useCallback(() => setPaletteOpen(true), [])
  useCommandShortcut(openPalette, Boolean(commands?.length))
  const shortcut = useCommandShortcutLabel()
  const groups = [...new Set(commands?.map((command) => command.group))]
  const topBarHiddenOnMd = !breadcrumb && !topActions
  const link = (item: AppNavItem) => (
    <SidebarItem key={item.href} asChild title={item.label} icon={item.icon} badge={item.count} active={item.current}>
      <a href={item.href}>{item.label}</a>
    </SidebarItem>
  )
  const sidebarBody = (
    <>
      <SidebarHeader className='h-12'>
        {brand === 'logo'
          ? <SidebarBrand product={product} />
          : <ProductSwitcher product={product} workspace={workspace} onProductChange={onProductChange} className='px-2.5' />}
      </SidebarHeader>
      <SidebarContent>
        {commands?.length
          ? <SidebarItem title='Search' icon={<Search />} badge={<Kbd className='border-0 bg-transparent'>{shortcut}</Kbd>} onClick={openPalette} />
          : null}
        <div className='flex flex-col gap-0.5'>{nav.map((item) => link(item))}</div>
        {secondaryNav && <SidebarGroup title={secondaryNav.title}>{secondaryNav.items.map((item) => link(item))}</SidebarGroup>}
        {footerNav?.length
          ? <div data-slot='app-shell-footer-nav' className='mt-auto flex flex-col gap-0.5 border-t border-sidebar-border pt-3'>{footerNav.map((item) => link(item))}</div>
          : null}
      </SidebarContent>
      <SidebarFooter>
        {sidebarFooter && <div className={fadingLabelClassName}>{sidebarFooter}</div>}
        {user && (
          <div className='flex items-center gap-2.5 px-1'>
            <Avatar><AvatarFallback>{user.initials}</AvatarFallback></Avatar>
            <span className={cn('flex flex-col leading-tight', fadingLabelClassName)}>
              <span className='text-[0.8125rem] font-semibold'>{user.name}</span>
              {user.role && <span className='text-xs text-muted-foreground'>{user.role}</span>}
            </span>
          </div>
        )}
        <SidebarCollapseButton />
        {sidebarNote && <SidebarNote>{sidebarNote}</SidebarNote>}
      </SidebarFooter>
    </>
  )

  return (
    <div data-slot='app-shell' className={cn('flex h-dvh overflow-hidden bg-background', className)}>
      <Sidebar variant='nav' label='Workspace' className='h-dvh max-md:hidden'>
        {sidebarBody}
      </Sidebar>
      <div className={cn('relative flex min-h-0 min-w-0 flex-1 flex-col', translucentTopBar && translucentColumnClassName, translucentTopBar && topBarHiddenOnMd && 'md:[--app-top-bar-height:0px]')}>
        <div
          data-slot='app-top-bar'
          data-translucent={translucentTopBar || undefined}
          className={cn('flex h-14 shrink-0 flex-wrap items-center gap-3 border-b px-6', translucentTopBar && 'glass-bar absolute inset-x-0 top-0 z-10', topBarHiddenOnMd && 'md:hidden')}
        >
          <SidebarSheet label='Workspace' className='-ms-2 md:hidden'>
            <Sidebar variant='nav' label='Workspace' collapsed={false} className='w-full'>{sidebarBody}</Sidebar>
          </SidebarSheet>
          {breadcrumb}
          {topActions && <div className='ms-auto flex items-center gap-1.5'>{topActions}</div>}
        </div>
        <main data-slot='app-shell-page' className={pageClassName}>{children}</main>
        {statusBar && (
          <footer data-slot='app-status-bar' aria-label='Status' className='flex h-10 shrink-0 items-center gap-3 border-t bg-background px-6 text-xs text-muted-foreground'>
            {statusBar}
          </footer>
        )}
      </div>
      {commands?.length
        ? (
            <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen}>
              <CommandInput placeholder={commandPlaceholder} />
              <CommandList>
                <CommandEmpty>{commandEmpty}</CommandEmpty>
                {groups.map((group) => (
                  <CommandGroup key={group} heading={group}>
                    {commands.filter((command) => command.group === group).map((command) => (
                      <CommandItem key={command.label} onSelect={() => { setPaletteOpen(false); command.onSelect() }}>{command.label}</CommandItem>
                    ))}
                  </CommandGroup>
                ))}
              </CommandList>
            </CommandDialog>
          )
        : null}
    </div>
  )
}
