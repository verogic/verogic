import { render, screen } from '@testing-library/react'
import { BottomNav } from './bottom-nav.component'

describe('BottomNav', () => {
  it('marks only the current tab', () => {
    render(
      <BottomNav
        items={[
          { label: 'Today', href: '/today', icon: null, current: true },
          { label: 'Timeline', href: '/timeline', icon: null },
        ]}
      />,
    )

    expect(screen.getByRole('link', { name: 'Today' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Timeline' })).not.toHaveAttribute('aria-current')
  })

  it('is solid by default and glass when translucent', () => {
    const items = [{ label: 'Today', href: '/today', icon: null }]
    const { rerender } = render(<BottomNav items={items} />)

    expect(screen.getByRole('navigation')).toHaveClass('bg-background')
    expect(screen.getByRole('navigation')).not.toHaveClass('glass-bar')

    rerender(<BottomNav items={items} translucent />)

    expect(screen.getByRole('navigation')).toHaveClass('glass-bar')
    expect(screen.getByRole('navigation')).not.toHaveClass('bg-background')
  })

  it('floats as a lens pill without the refraction filter where the browser cannot draw it', () => {
    render(<BottomNav items={[{ label: 'Today', href: '/today', icon: null, current: true }]} lens translucent />)

    const nav = screen.getByRole('navigation')

    expect(nav).toHaveClass('glass-lens', 'rounded-full')
    expect(nav).not.toHaveClass('glass-bar')
    expect(nav).not.toHaveAttribute('data-refracting')
    expect(nav.querySelector('filter')).toBeNull()
    expect(screen.getByRole('link', { name: 'Today' })).toHaveAttribute('aria-current', 'page')
  })

  it('draws the Material navigation bar on a tonal surface, with a pill behind the current icon', () => {
    render(<BottomNav items={[{ label: 'Today', href: '/today', icon: null, current: true }]} material />)

    const nav = screen.getByRole('navigation')

    expect(nav).toHaveClass('bg-surface-container')
    expect(nav).not.toHaveClass('border-t')
    expect(screen.getByRole('link', { name: 'Today' }).firstElementChild).toHaveClass('group-aria-[current=page]:bg-brand-soft')
  })
})
