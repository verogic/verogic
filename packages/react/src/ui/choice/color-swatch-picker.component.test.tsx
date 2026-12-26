import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ColorSwatchPicker } from './color-swatch-picker.component'

const colors = [{ value: '#ffd27a', label: 'Warm white' }, { value: '#ffffff', label: 'White' }, { value: '#7ab8ff', label: 'Cool blue' }]

describe('ColorSwatchPicker', () => {
  it('is a radio group with one named option for each colour', () => {
    render(<ColorSwatchPicker aria-label='Colour' colors={colors} defaultValue='#ffffff' />)

    expect(screen.getByRole('radiogroup', { name: 'Colour' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio').map((radio) => radio.getAttribute('aria-label'))).toEqual(['Warm white', 'White', 'Cool blue'])
    expect(screen.getByRole('radio', { name: 'White' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Warm white' })).toHaveStyle({ backgroundColor: '#ffd27a' })
  })

  it('reports the colour that the person chooses', async () => {
    const onValueChange = jest.fn()
    render(<ColorSwatchPicker aria-label='Colour' colors={colors} onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('radio', { name: 'Cool blue' }))

    expect(onValueChange).toHaveBeenCalledWith('#7ab8ff')
  })
})
