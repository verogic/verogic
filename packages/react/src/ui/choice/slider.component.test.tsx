import { render, screen } from '@testing-library/react'
import { Slider } from './slider.component'

describe('Slider', () => {
  it('has one thumb per value for a range, with formatted values', () => {
    render(<Slider aria-label='Price' defaultValue={[20, 80]} showValue formatValue={(value) => `€${String(value)}`} />)

    const thumbs = screen.getAllByRole('slider', { name: 'Price' })

    expect(thumbs).toHaveLength(2)
    expect(thumbs[1]).toHaveAttribute('aria-valuetext', '€80')
    expect([...document.querySelectorAll('[data-slot=slider-value]')].map((label) => label.textContent)).toEqual(['€20', '€80'])
  })

  it('keeps a value label inside the slider at the ends of the scale', () => {
    render(<Slider aria-label='Room' defaultValue={[0, 100]} showValue />)

    const [low, high] = document.querySelectorAll<HTMLElement>('[data-slot=slider-value]')

    expect(low).toHaveStyle({ insetInlineStart: '0%' })
    expect(low?.style.getPropertyValue('--share')).toBe('0%')
    expect(high).toHaveStyle({ insetInlineStart: '100%' })
    expect(high?.style.getPropertyValue('--share')).toBe('100%')
    expect(high).toHaveClass('-translate-x-(--share)')
  })

  it('shows the labels of its marks', () => {
    render(<Slider aria-label='Pain' max={10} defaultValue={[5]} marks={[0, { value: 5, label: 'Mid' }, { value: 10, label: 'Max' }]} />)

    expect(screen.getByText('Mid')).toBeInTheDocument()
    expect(screen.getByText('Max')).toBeInTheDocument()
  })

  it('takes the pointer in a 32 px band around the track, not only on the track', () => {
    const { container } = render(<Slider aria-label='Volume' defaultValue={[40]} />)

    expect(container.querySelector('[data-slot="slider"]')).toHaveClass('data-[orientation=horizontal]:min-h-8', 'cursor-pointer')
  })
})
