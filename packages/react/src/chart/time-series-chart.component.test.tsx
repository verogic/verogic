import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TimeSeriesChart } from './time-series-chart.component'

const at = (hour: number): Date => new Date(2026, 11, 26, hour)
const solar = { name: 'Solar', hue: 'amber' as const, area: true, points: [{ time: at(8), value: 0.2 }, { time: at(10), value: 1.4 }, { time: at(12), value: null }, { time: at(14), value: 2.4 }] }
const home = { name: 'Home', points: [{ time: at(8), value: 0.6 }, { time: at(10), value: 0.5 }, { time: at(14), value: 0.9 }] }

describe('TimeSeriesChart', () => {
  it('draws one line for each series, with a gap for a missing reading, and the area of a series that asks for it', () => {
    const { container } = render(<TimeSeriesChart label='Power today' series={[solar, home]} locale='en-GB' />)
    const solarPaths = container.querySelectorAll(':scope [data-series="Solar"] path')
    const homePaths = container.querySelectorAll(':scope [data-series="Home"] path')

    expect(screen.getByRole('group', { name: 'Power today' })).toBeInTheDocument()
    expect(solarPaths).toHaveLength(2)
    expect(solarPaths[1]!.getAttribute('d')!.match(/M/g)).toHaveLength(2)
    expect(solarPaths[1]).toHaveAttribute('stroke', 'var(--color-amber-500)')
    expect(homePaths).toHaveLength(1)
    expect(homePaths[0]).toHaveAttribute('stroke', 'var(--chart-2)')
  })

  it('labels the value axis with round ticks from zero and the time axis with hours', () => {
    const { container } = render(<TimeSeriesChart label='Power today' series={[solar]} from={at(0)} to={at(24)} unit='kW' locale='en-GB' />)
    const labels = [...container.querySelectorAll('text')].map((text) => text.textContent)

    expect(labels).toEqual(expect.arrayContaining(['0', '1', '2', '3', '00:00', '06:00', '12:00', '18:00']))
  })

  it('labels a longer axis with days', () => {
    const month = { name: 'Energy', points: [{ time: new Date(2026, 11, 1), value: 4 }, { time: new Date(2026, 11, 31), value: 9 }] }
    const { container } = render(<TimeSeriesChart label='Energy this month' series={[month]} locale='en-GB' />)
    const labels = [...container.querySelectorAll('text')].map((text) => text.textContent)

    expect(labels).toEqual(expect.arrayContaining(['1 Dec', '8 Dec', '15 Dec']))
  })

  it('shows a legend only for more than one line', () => {
    const { container, rerender } = render(<TimeSeriesChart label='Power' series={[solar]} />)

    expect(container.querySelector('[data-slot=chart-legend]')).not.toBeInTheDocument()

    rerender(<TimeSeriesChart label='Power' series={[solar, home]} />)

    expect(container.querySelector('[data-slot=chart-legend]')).toHaveTextContent('SolarHome')
  })

  it('moves a cursor with the arrow keys and reads the values there', async () => {
    render(<TimeSeriesChart label='Power today' series={[solar, home]} unit='kW' locale='en-GB' />)
    screen.getByRole('group', { name: 'Power today' }).focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')

    expect(screen.getByRole('status')).toHaveTextContent('26 Dec 2026, 10:00')
    expect(screen.getByRole('status')).toHaveTextContent('Solar: 1.4 kW')
    expect(screen.getByRole('status')).toHaveTextContent('Home: 0.5 kW')

    await userEvent.keyboard('{ArrowRight}')

    expect(screen.getByRole('status')).toHaveTextContent('Solar: —')

    await userEvent.keyboard('{End}')

    expect(screen.getByRole('status')).toHaveTextContent('Solar: 2.4 kW')

    await userEvent.keyboard('{Escape}')

    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('puts the cursor on the reading nearest to the pointer', () => {
    const { container } = render(<TimeSeriesChart label='Power today' series={[home]} unit='kW' locale='en-GB' />)
    // The plot is 580 px wide from x = 48 with the fallback width of 640, and jsdom puts the chart at x = 0.
    // jsdom's pointer events carry no position, so a mouse event with the pointer event's name stands in.
    fireEvent(container.querySelector('svg')!, new MouseEvent('pointermove', { bubbles: true, clientX: 48 + 580 * 0.3 }))

    expect(screen.getByRole('status')).toHaveTextContent('Home: 0.5 kW')

    fireEvent.pointerLeave(container.querySelector('svg')!)

    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('sums each line up for screen readers', () => {
    render(<TimeSeriesChart label='Power today' series={[solar]} unit='kW' locale='en-GB' />)

    expect(screen.getByText('Solar: lowest 0.2, highest 2.4, latest 2.4 kW.')).toBeInTheDocument()
  })

  it('shows the empty text when no line has a reading', () => {
    render(<TimeSeriesChart label='Power today' series={[{ name: 'Solar', points: [{ time: at(8), value: null }] }]} empty='The inverter sleeps.' />)

    expect(screen.getByRole('group', { name: 'Power today' })).toHaveTextContent('The inverter sleeps.')
  })

  it('uses the given formats', () => {
    const { container } = render(<TimeSeriesChart label='Power' series={[home]} formatValue={(value) => `${String(value)}!`} formatTime={() => 'tick'} />)
    const labels = [...container.querySelectorAll('text')].map((text) => text.textContent)

    expect(labels).toContain('1!')
    expect(labels).toContain('tick')
  })
})
