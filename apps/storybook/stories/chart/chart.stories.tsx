import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { type ChartSeries, EnergyFlow, SegmentedControl, SegmentedControlItem, Stack, TimeSeriesChart } from '@verogic/react'
import { BatteryCharging, Car, House, Sun, UtilityPole } from 'lucide-react'

const meta = {
  title:   'Shared/Chart',
  globals: { product: 'homgic' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const START = new Date(2026, 5, 20).getTime()

/**
 * The solar power of one moment of a summer day, as a bell around 13:00.
 *
 * @param time - The moment, in milliseconds since the epoch.
 * @returns The power, in kW.
 */
function solarAt (time: number): number {
  const hour = ((time - START) % DAY) / HOUR

  return Math.max(0, Number((3.2 * Math.exp(-((hour - 13) ** 2) / 14) - 0.15).toFixed(2)))
}

/**
 * Builds the readings of a period.
 *
 * @param days - The length of the period, in days.
 * @param step - The time between two readings, in milliseconds.
 * @param value - Gives the value of a moment.
 * @returns The readings.
 */
function readings (days: number, step: number, value: (time: number) => number | null): ChartSeries['points'] {
  return Array.from({ length: Math.floor((days * DAY) / step) + 1 }, (_, index) => ({ time: START + index * step, value: value(START + index * step) }))
}

const DAY_SERIES: ChartSeries[] = [
  { name: 'Solar', hue: 'amber', area: true, points: readings(1, HOUR / 4, solarAt) },
  { name: 'Home', hue: 'cyan', points: readings(1, HOUR / 4, (time) => Number((0.4 + 0.3 * Math.abs(Math.sin(time / (3 * HOUR)))).toFixed(2))) },
]

/** One day of solar power against the home's use. Move the pointer over the chart, or focus it and use the arrow keys. */
export const Day: Story = {
  render: () => <TimeSeriesChart label='Power today' series={DAY_SERIES} from={START} to={START + DAY} unit='kW' />,
}

/** A period switch above the chart: the app chooses the readings and the axis for a day, a week or a month. */
export const DayWeekMonth: Story = {
  render: function DayWeekMonthStory () {
    const [period, setPeriod] = useState('day')
    const days = { day: 1, week: 7, month: 30 }[period] ?? 1
    const step = days === 1 ? HOUR / 4 : (days === 7 ? HOUR : 6 * HOUR)

    return (
      <Stack>
        <SegmentedControl value={period} onValueChange={(value) => { if (value) setPeriod(value) }} aria-label='Period'>
          <SegmentedControlItem value='day'>Day</SegmentedControlItem>
          <SegmentedControlItem value='week'>Week</SegmentedControlItem>
          <SegmentedControlItem value='month'>Month</SegmentedControlItem>
        </SegmentedControl>
        <TimeSeriesChart label={`Solar power, ${period}`} series={[{ name: 'Solar', hue: 'amber', area: true, points: readings(days, step, solarAt) }]} from={START} to={START + days * DAY} unit='kW' />
      </Stack>
    )
  },
}

/** A line with a gap, where the inverter gave no reading, and values below zero, where the home sends power to the grid. */
export const GapsAndNegativeValues: Story = {
  render: () => (
    <TimeSeriesChart
      label='Grid power today'
      unit='kW'
      from={START}
      to={START + DAY}
      series={[{
        name:   'Grid',
        points: readings(1, HOUR / 2, (time) => {
          const hour = ((time - START) % DAY) / HOUR

          return hour > 15 && hour < 17 ? null : Number((0.6 - solarAt(time)).toFixed(2))
        }),
      }]}
    />
  ),
}

/** No reading in the period. */
export const Empty: Story = {
  render: () => <TimeSeriesChart label='Power today' series={[{ name: 'Solar', points: [] }]} empty='The inverter gave no reading today.' />,
}

/** Where the energy goes now: solar feeds the home, the car and the battery, and the grid carries nothing. */
export const Flow: Story = {
  render: () => (
    <EnergyFlow
      label='Energy now'
      nodes={[
        { id: 'solar', label: 'Solar', value: '3.1 kW', icon: <Sun />, position: 'top', hue: 'amber' },
        { id: 'grid', label: 'Grid', value: '0 kW', icon: <UtilityPole />, position: 'start', hue: 'violet' },
        { id: 'home', label: 'Home', value: '0.7 kW', icon: <House />, position: 'center' },
        { id: 'battery', label: 'Battery', value: '0.9 kW · 64 %', icon: <BatteryCharging />, position: 'end', hue: 'green' },
        { id: 'car', label: 'Car', value: '1.5 kW', icon: <Car />, position: 'bottom', hue: 'blue' },
      ]}
      flows={[
        { from: 'solar', to: 'home', value: '3.1 kW' },
        { from: 'grid', to: 'home', active: false },
        { from: 'home', to: 'battery', value: '0.9 kW' },
        { from: 'home', to: 'car', value: '1.5 kW' },
      ]}
    />
  ),
}

/** At night the grid feeds the home, and the other flows are idle. */
export const FlowAtNight: Story = {
  render: () => (
    <EnergyFlow
      label='Energy now'
      nodes={[
        { id: 'solar', label: 'Solar', value: '0 kW', icon: <Sun />, position: 'top', hue: 'amber' },
        { id: 'grid', label: 'Grid', value: '0.4 kW', icon: <UtilityPole />, position: 'start', hue: 'violet' },
        { id: 'home', label: 'Home', value: '0.4 kW', icon: <House />, position: 'center' },
      ]}
      flows={[{ from: 'solar', to: 'home', active: false }, { from: 'grid', to: 'home', value: '0.4 kW' }]}
    />
  ),
}
