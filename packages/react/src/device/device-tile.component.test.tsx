import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DeviceTile } from './device-tile.component'

describe('DeviceTile', () => {
  it('shows the name and the state as plain content without a link or a handler', () => {
    render(<DeviceTile name='Inverter' state='1.8 kW' icon={<svg />} />)

    expect(screen.getByText('Inverter')).toBeInTheDocument()
    expect(screen.getByText('1.8 kW')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('links the icon and the text to the page of the device, apart from the control', async () => {
    const onCheckedChange = jest.fn()
    render(<DeviceTile name='Lamp' state='On' icon={<svg />} href='#lamp' control={<input type='checkbox' aria-label='Lamp on' onChange={onCheckedChange} />} />)
    const link = screen.getByRole('link', { name: /Lamp\s*On/ })

    expect(link).toHaveAttribute('href', '#lamp')
    expect(link).not.toContainElement(screen.getByRole('checkbox', { name: 'Lamp on' }))

    await userEvent.click(screen.getByRole('checkbox', { name: 'Lamp on' }))

    expect(onCheckedChange).toHaveBeenCalledTimes(1)
  })

  it('is a button with a select handler', async () => {
    const onSelect = jest.fn()
    render(<DeviceTile name='Charger' icon={<svg />} onSelect={onSelect} />)
    await userEvent.click(screen.getByRole('button', { name: 'Charger' }))

    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('marks an active and an unavailable device', () => {
    const { container, rerender } = render(<DeviceTile name='Lamp' icon={<svg />} active />)

    expect(container.firstChild).toHaveAttribute('data-active', 'true')
    expect(container.querySelector('[aria-hidden]')).toHaveClass('bg-brand-soft')

    rerender(<DeviceTile name='Lamp' state='Offline' icon={<svg />} active unavailable />)

    expect(container.firstChild).toHaveAttribute('data-unavailable', 'true')
    expect(container.querySelector('[aria-hidden]')).toHaveClass('bg-muted')
  })
})
