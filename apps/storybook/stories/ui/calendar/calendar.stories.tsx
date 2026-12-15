import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { ptBR } from 'react-day-picker/locale'
import { Calendar, Card, DatePicker, DateRangePicker, Field } from '@verogic/react'

const meta = {
  title: 'Primitives/Calendar',
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const TODAY = new Date(2026, 11, 6)

/** A single day, with no day after today, like a history. */
export const SingleDay: Story = {
  render: function SingleDayStory () {
    const [day, setDay] = useState<Date | undefined>(TODAY)

    return <Card className='w-fit'><Calendar mode='single' selected={day} onSelect={setDay} defaultMonth={TODAY} today={TODAY} disabled={{ after: TODAY }} /></Card>
  },
}

/** A day log: today in the product colour, the days with records faded, and no day after today. */
export const DayLog: Story = {
  render: function DayLogStory () {
    const [day, setDay] = useState<Date | undefined>(TODAY)
    const marked = [1, 2, 4, 5].map((date) => new Date(2026, 11, date))

    return <Card className='w-fit'><Calendar mode='single' selected={day} onSelect={setDay} defaultMonth={TODAY} today={TODAY} weekStartsOn={1} highlightToday markedDays={marked} disableFuture /></Card>
  },
}

/** A range of days, over two months, in Portuguese. */
export const Range: Story = {
  render: function RangeStory () {
    const [range, setRange] = useState<DateRange | undefined>(() => ({ from: new Date(2026, 11, 2), to: new Date(2026, 11, 9) }))

    return <Card className='w-fit'><Calendar mode='range' numberOfMonths={2} selected={range} onSelect={setRange} defaultMonth={TODAY} locale={ptBR} /></Card>
  },
}

/** The date picker: a button that opens the calendar in a popover. */
export const Picker: Story = {
  render: function PickerStory () {
    const [day, setDay] = useState<Date | undefined>()

    return <div className='w-64'><Field label='Due date'><DatePicker value={day} onValueChange={setDay} formatLocale='en-GB' /></Field></div>
  },
}

const DAY_MS = 86_400_000

/** The date range picker, with presets beside two months and no day after today. */
export const RangePicker: Story = {
  render: function RangePickerStory () {
    const [range, setRange] = useState<DateRange | undefined>()
    const presets = [
      { label: 'Today', range: { from: TODAY, to: TODAY } },
      { label: 'Last 7 days', range: { from: new Date(TODAY.getTime() - 6 * DAY_MS), to: TODAY } },
      { label: 'Last 30 days', range: { from: new Date(TODAY.getTime() - 29 * DAY_MS), to: TODAY } },
      { label: 'This month', range: { from: new Date(2026, 11, 1), to: TODAY } },
    ]

    return <div className='w-72'><Field label='Period'><DateRangePicker value={range} onValueChange={setRange} presets={presets} max={TODAY} formatLocale='en-GB' /></Field></div>
  },
}
