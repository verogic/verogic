import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppShell, AppShellBody, AppShellHeader, type AppNavItem } from './app-shell.component'

const nav: AppNavItem[] = [
  { label: 'Recipes', href: '/recipes', icon: null, count: 12 },
  { label: 'Runs', href: '/runs', icon: null, current: true },
]

describe('AppShell', () => {
  it('marks the current page in the sidebar', () => {
    render(<AppShell product='pargic' nav={nav}>page</AppShell>)

    expect(screen.getByRole('link', { name: 'Runs' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /Recipes/ })).not.toHaveAttribute('aria-current')
    expect(screen.getByRole('main')).toHaveTextContent('page')
  })

  it('opens the command palette with Ctrl K and runs the picked command', async () => {
    const onSelect = jest.fn()

    render(<AppShell product='pargic' nav={nav} commands={[{ label: 'New recipe', group: 'Actions', onSelect }]}>page</AppShell>)
    await userEvent.keyboard('{Control>}k{/Control}')
    await userEvent.click(await screen.findByRole('option', { name: 'New recipe' }))

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the palette texts the product passes in', async () => {
    render(<AppShell product='daygic' nav={nav} commands={[{ label: 'Check now', group: 'Actions', onSelect: () => {} }]} commandPlaceholder='Search situations' commandEmpty='Nothing found.'>page</AppShell>)
    await userEvent.keyboard('{Control>}k{/Control}')
    const input = await screen.findByPlaceholderText('Search situations')
    await userEvent.type(input, 'zzz')

    expect(await screen.findByText('Nothing found.')).toBeInTheDocument()
  })

  it('shows the product symbol as the collapse button, and no switcher, for a single-product app', async () => {
    render(<AppShell product='daygic' brand='logo' nav={nav}>page</AppShell>)

    const toggle = screen.getByRole('button', { name: 'daygic: collapse sidebar' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.queryByRole('button', { name: /switch product/i })).not.toBeInTheDocument()
    await userEvent.click(toggle)
    expect(screen.getByRole('button', { name: 'daygic: expand sidebar' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('puts the footer entries in their own group after the main entries', () => {
    render(<AppShell product='daygic' brand='logo' nav={nav} footerNav={[{ label: 'Settings', href: '/settings', icon: null }]}>page</AppShell>)
    const settings = screen.getByRole('link', { name: 'Settings' })
    const group = settings.closest('[data-slot="app-shell-footer-nav"]')

    expect(group).not.toBeNull()
    expect(group).not.toContainElement(screen.getByRole('link', { name: 'Runs' }))
    expect(screen.getByRole('link', { name: 'Runs' }).compareDocumentPosition(settings) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('puts the note last in the sidebar foot, under the collapse button', () => {
    render(<AppShell product='daygic' brand='logo' nav={nav} sidebarNote='version 0.6.4'>page</AppShell>)
    const note = screen.getByText('version 0.6.4').closest('[data-slot="sidebar-note"]')

    expect(note).not.toBeNull()
    expect(note?.parentElement?.lastElementChild).toBe(note)
  })

  it('hides search when there are no commands', () => {
    render(<AppShell product='pargic' nav={nav}>page</AppShell>)

    expect(screen.queryByRole('button', { name: /Search/ })).not.toBeInTheDocument()
  })

  it('puts the status bar under the page, beside the sidebar', () => {
    render(<AppShell product='daygic' brand='logo' nav={nav} statusBar='Listening'>page</AppShell>)
    const bar = screen.getByRole('contentinfo', { name: 'Status' })

    expect(bar).toHaveTextContent('Listening')
    expect(screen.getByRole('main').nextElementSibling).toBe(bar)
  })

  it('shows the top bar only on small screens when it has nothing but the sidebar button', () => {
    const { container, rerender } = render(<AppShell product='daygic' nav={nav}>page</AppShell>)

    expect(container.querySelector('[data-slot=app-top-bar]')).toHaveClass('md:hidden')

    rerender(<AppShell product='daygic' nav={nav} topActions={<button type='button'>Help</button>}>page</AppShell>)
    expect(container.querySelector('[data-slot=app-top-bar]')).not.toHaveClass('md:hidden')
  })

  it('lays out a pinned header and a scrolling body inside the page', () => {
    render(
      <AppShell product='daygic' nav={nav} statusBar='Listening'>
        <>
          <AppShellHeader>Today</AppShellHeader>
          <AppShellBody>Morning briefing</AppShellBody>
        </>
      </AppShell>,
    )
    const page = screen.getByRole('main')

    expect(page.firstElementChild).toHaveAttribute('data-slot', 'app-shell-header')
    expect(page.lastElementChild).toHaveAttribute('data-slot', 'app-shell-body')
    expect(page.lastElementChild).toHaveTextContent('Morning briefing')
  })

  it('keeps the children of the body at their content height, so a tall card scrolls and is not cut', () => {
    render(<AppShell product='daygic' nav={nav}><AppShellBody>Morning briefing</AppShellBody></AppShell>)

    expect(screen.getByText('Morning briefing')).toHaveClass('[&>*]:shrink-0')
  })

  it('keeps the top bar solid and in the flow by default', () => {
    const { container } = render(<AppShell product='daygic' nav={nav} topActions={<button type='button'>Help</button>}>page</AppShell>)
    const bar = container.querySelector('[data-slot=app-top-bar]')

    expect(bar).not.toHaveClass('glass-bar')
    expect(bar).not.toHaveClass('absolute')
    expect(bar).not.toHaveAttribute('data-translucent')
  })

  it('floats a glass top bar over the page and pads the page by its height', () => {
    const { container } = render(<AppShell product='daygic' nav={nav} topActions={<button type='button'>Help</button>} translucentTopBar>page</AppShell>)
    const bar = container.querySelector('[data-slot=app-top-bar]')
    const column = bar?.parentElement

    expect(bar).toHaveClass('glass-bar', 'absolute', 'top-0')
    expect(bar).toHaveAttribute('data-translucent', 'true')
    expect(column).toHaveClass('[--app-top-bar-height:3.5rem]', '[&>[data-slot=app-shell-page]]:pt-[calc(var(--app-top-bar-height)+1.5rem)]')
    expect(column).not.toHaveClass('md:[--app-top-bar-height:0px]')
  })

  it('drops the top padding on wide screens when the glass top bar shows only on small ones', () => {
    const { container } = render(<AppShell product='daygic' nav={nav} translucentTopBar>page</AppShell>)

    expect(container.querySelector('[data-slot=app-top-bar]')?.parentElement).toHaveClass('md:[--app-top-bar-height:0px]')
  })
})
