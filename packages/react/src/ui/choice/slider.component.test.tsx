import { render, screen } from '@testing-library/react'
import { Slider } from './slider.component'

describe('Slider', () => {
  it('has one thumb per value for a range, with formatted values', () => {
    render(<Slider aria-label='Price' defaultValue={[20, 80]} showValue formatValue={(value) => `€${String(value)}`} />)

    const thumbs = screen.getAllByRole('slider', { name: 'Price' })

    expect(thumbs).toHaveLength(2)
    expect(thumbs[1]).toHaveAttribute('aria-valuetext', '€80')
    expect(thumbs[0]).toHaveTextContent('€20')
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
