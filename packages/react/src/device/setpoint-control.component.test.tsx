import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SetpointControl } from './setpoint-control.component'

describe('SetpointControl', () => {
  it('shows the value with the decimals of the step, the unit and the line under it', () => {
    render(<SetpointControl label='Target temperature' value={21} unit='°C' current='Now 20.5 °C' onValueChange={() => {}} />)
    const group = screen.getByRole('group', { name: 'Target temperature' })

    expect(group).toHaveTextContent('21.0°C')
    expect(group).toHaveTextContent('Now 20.5 °C')
  })

  it('moves the value by one step with the buttons', async () => {
    const onValueChange = jest.fn()
    render(<SetpointControl label='Target temperature' value={21} onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Raise Target temperature' }))
    await userEvent.click(screen.getByRole('button', { name: 'Lower Target temperature' }))

    expect(onValueChange.mock.calls).toEqual([[21.5], [20.5]])
  })

  it('turns a button off at its limit', () => {
    render(<SetpointControl label='Limit' value={16} min={6} max={16} step={1} onValueChange={() => {}} />)

    expect(screen.getByRole('button', { name: 'Raise Limit' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Lower Limit' })).toBeEnabled()
  })

  it('turns both buttons off when disabled', () => {
    render(<SetpointControl label='Limit' value={10} disabled onValueChange={() => {}} />)

    expect(screen.getByRole('button', { name: 'Raise Limit' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Lower Limit' })).toBeDisabled()
  })

  it('uses the given format', () => {
    render(<SetpointControl label='Limit' value={10} formatValue={(value) => `${String(value)} A`} onValueChange={() => {}} />)

    expect(screen.getByRole('group', { name: 'Limit' })).toHaveTextContent('10 A')
  })
})
