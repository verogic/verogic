import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StatCard } from './stat-card.component'

describe('StatCard', () => {
  it('shows the label, the value and the change, and is not a link without href', () => {
    render(<StatCard label='Solar power' value='1.8 kW' delta='+0.3 kW' tone='positive' />)

    expect(screen.getByText('Solar power')).toBeInTheDocument()
    expect(screen.getByText('1.8 kW')).toBeInTheDocument()
    expect(screen.getByText('+0.3 kW')).toHaveClass('text-success')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('draws the sparkline only for a series of two values or more', () => {
    const { container, rerender } = render(<StatCard label='Power' value='1' series={[1]} />)

    expect(container.querySelector('svg')).not.toBeInTheDocument()

    rerender(<StatCard label='Power' value='1' series={[1, 2, 3]} />)

    expect(container.querySelector('path')).toHaveAttribute('d', expect.stringMatching(/^M0\.0/))
  })

  it('is one link to the page of the number with href', () => {
    render(<StatCard label='Devices' value='12' href='#devices' />)
    const link = screen.getByRole('link', { name: /Devices\s*12/ })

    expect(link).toHaveAttribute('href', '#devices')
    expect(link).toHaveAttribute('data-slot', 'stat-card')
  })

  it('passes linkProps to the link', async () => {
    const onClick = jest.fn((event: { preventDefault: () => void }) => { event.preventDefault() })
    render(<StatCard label='Devices' value='12' href='/devices' linkProps={{ onClick }} />)
    await userEvent.click(screen.getByRole('link'))

    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
