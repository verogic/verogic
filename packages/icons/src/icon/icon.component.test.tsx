import { render, screen } from '@testing-library/react'
import { createIcon, Icon } from './icon.component.tsx'
import type { GlyphNode } from './icon.contract.ts'

const nodes: GlyphNode[] = [
  ['rect', 's', { x: 3, y: 3, width: 18, height: 18, rx: 2 }],
  ['path', 'pk', { d: 'M6 12h12', strokeWidth: 3 }],
  ['circle', 'p', { cx: 12, cy: 12, r: 2 }],
]

describe('Icon', () => {
  it('paints the brand tone with CSS variable fallbacks', () => {
    const { container } = render(<Icon nodes={nodes} />)
    const [rect, path, circle] = container.querySelectorAll('rect, path, circle')

    expect(rect).toHaveAttribute('fill', 'var(--icon-secondary, color-mix(in oklab, var(--brand, currentColor) 30%, var(--brand-soft, transparent)))')
    expect(circle).toHaveAttribute('fill', 'var(--icon-primary, var(--brand, currentColor))')
    expect(path).toHaveAttribute('stroke', 'var(--icon-primary, var(--brand, currentColor))')
  })

  it('paints the current tone from the text colour', () => {
    const { container } = render(<Icon nodes={nodes} tone='current' />)

    expect(container.querySelector('rect')).toHaveAttribute('fill', 'color-mix(in oklab, currentColor 18%, transparent)')
    expect(container.querySelector('circle')).toHaveAttribute('fill', 'currentColor')
  })

  it('draws bars with no fill, round ends and sharp joins', () => {
    const { container } = render(<Icon nodes={nodes} />)
    const path = container.querySelector('path')

    expect(path).toHaveAttribute('fill', 'none')
    expect(path).toHaveAttribute('stroke-width', '3')
    expect(path).toHaveAttribute('stroke-linecap', 'round')
    expect(path).toHaveAttribute('stroke-linejoin', 'miter')
    expect(path).toHaveAttribute('stroke-miterlimit', '8')
  })

  it('is hidden from assistive technology without a title', () => {
    const { container } = render(<Icon nodes={nodes} />)
    const svg = container.querySelector('svg')

    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).not.toHaveAttribute('role')
    expect(container.querySelector('title')).toBeNull()
  })

  it('is a named image with a title', () => {
    render(<Icon nodes={nodes} title='Settings' />)

    expect(screen.getByRole('img', { name: 'Settings' })).not.toHaveAttribute('aria-hidden')
  })

  it('is 24 by 24 by default and takes a number or a CSS length', () => {
    const { container, rerender } = render(<Icon nodes={nodes} />)
    const svg = container.querySelector('svg')

    expect(svg).toHaveAttribute('width', '24')
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24')
    rerender(<Icon nodes={nodes} size={16} />)
    expect(svg).toHaveAttribute('height', '16')
    rerender(<Icon nodes={nodes} size='1.5em' />)
    expect(svg).toHaveAttribute('width', '1.5em')
  })

  it('passes other SVG props and the class name through', () => {
    const { container } = render(<Icon nodes={nodes} className='nav-icon' data-testid='icon' />)

    expect(container.querySelector('svg')).toHaveClass('nav-icon')
    expect(screen.getByTestId('icon')).toBeInTheDocument()
  })
})

describe('createIcon', () => {
  it('makes a named component that draws the shapes', () => {
    const SquareIcon = createIcon('square-dot', nodes)
    const { container } = render(<SquareIcon size={32} title='Square' />)

    expect(SquareIcon.displayName).toBe('SquareDotIcon')
    expect(container.querySelector('svg')?.querySelectorAll(':scope > rect, :scope > path, :scope > circle')).toHaveLength(3)
    expect(screen.getByRole('img', { name: 'Square' })).toHaveAttribute('width', '32')
  })
})
