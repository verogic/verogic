import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SwitchRow } from './switch-row.component'

describe('SwitchRow', () => {
  it('names the switch with the label and describes it with the explanation', () => {
    render(<SwitchRow label='TV use' description='Off until you turn it on.' />)

    expect(screen.getByRole('switch', { name: 'TV use' })).toHaveAccessibleDescription('Off until you turn it on.')
  })

  it('flips from the switch and from the label', async () => {
    const onCheckedChange = jest.fn()
    render(<SwitchRow label='Energy' onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByRole('switch', { name: 'Energy' }))
    await userEvent.click(screen.getByText('Energy'))

    expect(onCheckedChange.mock.calls).toEqual([[true], [false]])
  })

  it('does not flip when disabled', async () => {
    const onCheckedChange = jest.fn()
    render(<SwitchRow label='Presence' disabled onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByText('Presence'))

    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(screen.getByRole('switch')).toBeDisabled()
  })
})
