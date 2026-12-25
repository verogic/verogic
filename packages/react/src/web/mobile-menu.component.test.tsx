import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MobileMenu } from './mobile-menu.component'

const links = [{ label: 'Services', href: '/services' }, { label: 'Docs', href: '/docs' }]

describe('MobileMenu', () => {
  it('opens a dialog with the links, and a close toggle showing the X', async () => {
    render(<MobileMenu links={links} actions={<a href='/contact'>Talk to us</a>} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))

    const dialog = screen.getByRole('dialog', { name: 'Menu' })
    const close = screen.getByRole('button', { name: 'Close menu' })

    expect(dialog).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toHaveTextContent('ServicesDocs')
    expect(screen.getByRole('link', { name: 'Talk to us' })).toBeInTheDocument()
    expect(close.querySelector('[data-slot="menu-icon"]')).toHaveAttribute('data-state', 'open')
  })

  it('draws lines between the links only with separators', async () => {
    const { unmount } = render(<MobileMenu links={links} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByRole('navigation', { name: 'Main' })).not.toHaveClass('divide-y')
    unmount()

    render(<MobileMenu links={links} separators />)
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByRole('navigation', { name: 'Main' })).toHaveClass('divide-y')
  })

  it('floats the panel as liquid glass with lens, growing out of the corner in place of the circle reveal', async () => {
    render(<MobileMenu links={links} lens />)
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))

    const panel = screen.getByRole('navigation', { name: 'Main' }).parentElement

    expect(panel).toHaveClass('glass-lens', 'rounded-[28px]', 'animate-lens-in')
    expect(panel).not.toHaveClass('bg-popover')
    expect(panel?.parentElement).not.toHaveClass('animate-menu-reveal')
    expect(panel?.querySelector('filter')).toBeNull()
  })

  it('reveals the panel from the toggle', async () => {
    render(<MobileMenu links={links} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))

    const menu = screen.getByRole('dialog', { name: 'Menu' })

    expect(menu.style.getPropertyValue('--menu-origin-x')).toMatch(/px$/)
    expect(menu.style.getPropertyValue('--menu-origin-y')).toMatch(/px$/)
  })

  it('ends the reveal circle at the far corner of the panel and its shadow', async () => {
    Object.assign(globalThis, { innerWidth: 400, innerHeight: 800 })
    render(<MobileMenu links={links} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))

    // jsdom puts the toggle at 0,0. The panel is 340 px wide plus a 64 px shadow, so the far corner is the bottom right one, (400, 800).
    const radius = screen.getByRole('dialog', { name: 'Menu' }).style.getPropertyValue('--menu-radius')

    expect(radius).toBe(`${Math.ceil(Math.hypot(400, 800))}px`)
  })

  it('closes from the X, from Escape and from a link', async () => {
    render(<MobileMenu links={links} />)
    const toggle = screen.getByRole('button', { name: 'Open menu' })

    await userEvent.click(toggle)
    await userEvent.click(screen.getByRole('button', { name: 'Close menu' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await userEvent.click(toggle)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await userEvent.click(toggle)
    await userEvent.click(screen.getByRole('link', { name: 'Docs' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(toggle).toHaveFocus()
  })

  it('keeps the toggle icon still until the menu is used', () => {
    render(<MobileMenu links={links} />)

    expect(screen.getByRole('button', { name: 'Open menu' }).querySelector('[data-slot="menu-icon"]')).not.toHaveAttribute('data-state')
  })
})

describe('MobileMenu toggles', () => {
  it('hides the page toggle icon while the menu draws its own over it', async () => {
    render(<MobileMenu links={links} />)
    const pageIcon = screen.getByRole('button', { name: 'Open menu' }).querySelector('[data-slot="menu-icon"]')

    expect(pageIcon).not.toHaveClass('invisible')

    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))

    expect(pageIcon).toHaveClass('invisible')
  })
})
