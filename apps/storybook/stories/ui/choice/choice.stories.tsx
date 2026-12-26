import type { Meta, StoryObj } from '@storybook/react-vite'
import { Label } from '@verogic/react'
import { Checkbox } from '@verogic/react'
import { RadioGroup, RadioGroupItem } from '@verogic/react'
import { SegmentedControl, SegmentedControlItem, Slider } from '@verogic/react'
import { ColorSwatchPicker, HueSlider, List, Switch, SwitchRow } from '@verogic/react'
import { ToggleGroup, ToggleGroupItem } from '@verogic/react'

const meta = {
  title: 'Primitives/Choice',
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Checkbox, including the indeterminate state of a partial selection. */
export const Checkboxes: Story = {
  render: () => (
    <div className='flex flex-col gap-2.5'>
      <Label><Checkbox defaultChecked />Skip pages with no records</Label>
      <Label><Checkbox />Keep raw HTML</Label>
      <Label><Checkbox checked='indeterminate' />Select all</Label>
      <Label><Checkbox disabled />Disabled</Label>
    </div>
  ),
}

/** A radio group of schedules. */
export const Radios: Story = {
  render: () => (
    <RadioGroup defaultValue='daily' className='flex gap-5' aria-label='Schedule'>
      {['daily', 'weekly', 'manual'].map((value) => <Label key={value}><RadioGroupItem value={value} />{value[0]?.toUpperCase() + value.slice(1)}</Label>)}
    </RadioGroup>
  ),
}

/** Switches in a settings row. */
export const Switches: Story = {
  render: () => (
    <div className='flex max-w-xs flex-col gap-3'>
      <Label className='justify-between'>Notify on failure<Switch defaultChecked /></Label>
      <Label className='justify-between'>Run on device only<Switch /></Label>
    </div>
  ),
}

/** A slider with a label. */
export const Sliders: Story = {
  render: () => (
    <div className='flex max-w-xs flex-col gap-2'>
      <Label>Match threshold</Label>
      <Slider defaultValue={[85]} aria-label='Match threshold' />
      <Label className='mt-4'>Price range</Label>
      <Slider defaultValue={[20, 70]} showValue formatValue={(value) => `€${String(value)}`} aria-label='Price' />
      <Label className='mt-4'>Pain</Label>
      <Slider max={10} defaultValue={[4]} marks={[{ value: 0, label: 'None' }, 5, { value: 10, label: 'Worst' }]} aria-label='Pain' />
      <div className='mt-4 flex h-40 gap-8'>
        <Slider orientation='vertical' defaultValue={[30]} aria-label='Volume' />
        <Slider orientation='vertical' defaultValue={[60]} showValue aria-label='Bass' />
      </div>
    </div>
  ),
}

/** A segmented toggle group. */
export const Toggles: Story = {
  render: () => (
    <ToggleGroup type='single' defaultValue='all' aria-label='Run kind'>
      <ToggleGroupItem value='all'>All</ToggleGroupItem>
      <ToggleGroupItem value='scheduled'>Scheduled</ToggleGroupItem>
      <ToggleGroupItem value='manual'>Manual</ToggleGroupItem>
    </ToggleGroup>
  ),
}

/** A segmented control: one choice is always on, and the thumb slides to it. */
export const Segmented: Story = {
  render: () => (
    <div className='flex max-w-sm flex-col gap-4'>
      <SegmentedControl defaultValue='week' aria-label='Calendar view'>
        <SegmentedControlItem value='day'>Day</SegmentedControlItem>
        <SegmentedControlItem value='week'>Week</SegmentedControlItem>
        <SegmentedControlItem value='month'>Month</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl fitted defaultValue='gain' aria-label='Kind'>
        <SegmentedControlItem value='gain'>Gains spoons</SegmentedControlItem>
        <SegmentedControlItem value='use'>Uses spoons</SegmentedControlItem>
      </SegmentedControl>
    </div>
  ),
}

/** Settings with a switch and an explanation each, in a list: a click on the label flips the switch. */
export const SwitchRows: Story = {
  render: () => (
    <List dividers className='max-w-lg'>
      <li><SwitchRow label='Energy' description='How much the home made and used each day.' defaultChecked /></li>
      <li><SwitchRow label='TV use' description='Which app was on, and for how long. It shows what other people in the home do, so it is off until you turn it on.' /></li>
      <li><SwitchRow label='Presence' description='Not available until a device reports it.' disabled /></li>
    </List>
  ),
}

/** Preset colours as a radio group, and a slider over the colour wheel for any colour. */
export const Colours: Story = {
  render: () => (
    <div className='flex max-w-sm flex-col gap-6'>
      <ColorSwatchPicker
        aria-label='Colour'
        defaultValue='#ffd27a'
        colors={[{ value: '#ffd27a', label: 'Warm white' }, { value: '#ffffff', label: 'White' }, { value: '#cfe4ff', label: 'Cool white' }, { value: '#ff6b6b', label: 'Red' }, { value: '#5ad17a', label: 'Green' }, { value: '#6ba8ff', label: 'Blue' }]}
      />
      <HueSlider defaultValue={210} showValue aria-label='Hue' />
    </div>
  ),
}
