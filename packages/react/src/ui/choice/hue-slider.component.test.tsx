import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HueSlider } from './hue-slider.component'

describe('HueSlider', () => {
  it('is a slider from 0 to 360 degrees that says its hue', () => {
    render(<HueSlider aria-label='Colour' defaultValue={120} />)
    const slider = screen.getByRole('slider', { name: 'Colour' })

    expect(slider).toHaveAttribute('aria-valuemin', '0')
    expect(slider).toHaveAttribute('aria-valuemax', '360')
    expect(slider).toHaveAttribute('aria-valuenow', '120')
    expect(slider).toHaveAttribute('aria-valuetext', '120°')
  })

  it('reports the hue as one number', async () => {
    const onValueChange = jest.fn()
    render(<HueSlider aria-label='Colour' defaultValue={120} onValueChange={onValueChange} />)
    screen.getByRole('slider').focus()
    await userEvent.keyboard('{ArrowRight}')

    expect(onValueChange).toHaveBeenCalledWith(121)
  })

  it('follows a controlled value', () => {
    const { rerender } = render(<HueSlider aria-label='Colour' value={10} />)
    rerender(<HueSlider aria-label='Colour' value={200} />)

    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '200')
  })
})
