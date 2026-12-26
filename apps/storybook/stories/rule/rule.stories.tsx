import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button, CardGrid, RuleCard } from '@verogic/react'
import { Car, Lightbulb, Moon, Pencil, Sun } from 'lucide-react'

const meta = {
  title:   'Shared/Rule',
  globals: { product: 'homgic' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Rules that a person can read: one that ran, one that did not run yet, and one that is off. */
export const Rules: Story = {
  render: function RulesStory () {
    const [on, setOn] = useState({ car: true, lights: true, night: false })

    return (
      <CardGrid min='lg'>
        <RuleCard
          name='Charge the car with solar'
          enabled={on.car}
          onEnabledChange={(car) => { setOn({ ...on, car }) }}
          clauses={[
            { kind: 'trigger', icon: <Sun />, text: 'solar power is above 1.5 kW for 5 minutes' },
            { kind: 'condition', icon: <Car />, text: 'the car is plugged in' },
            { kind: 'action', icon: <Car />, text: 'start to charge the car' },
          ]}
          lastRun={{ time: 'today 11:42', reason: 'Solar power was 1.8 kW and the car was plugged in.' }}
          actions={<Button variant='ghost' size='icon-sm' aria-label='Edit Charge the car with solar'><Pencil /></Button>}
        />
        <RuleCard
          name='Hall light at sunset'
          enabled={on.lights}
          onEnabledChange={(lights) => { setOn({ ...on, lights }) }}
          clauses={[
            { kind: 'trigger', icon: <Moon />, text: 'the sun sets' },
            { kind: 'action', icon: <Lightbulb />, text: 'turn the hall light on at 40 %' },
          ]}
          lastRun={null}
        />
        <RuleCard
          name='Everything off at night'
          enabled={on.night}
          onEnabledChange={(night) => { setOn({ ...on, night }) }}
          clauses={[
            { kind: 'trigger', text: 'the time is 23:30' },
            { kind: 'condition', text: 'nobody watches TV' },
            { kind: 'action', text: 'turn the lights off' },
            { kind: 'action', text: 'turn the TV sockets off' },
          ]}
          lastRun={{ time: 'yesterday 23:30', reason: 'It was 23:30 and the TV was off.' }}
        />
      </CardGrid>
    )
  },
}

/** A rule that only shows itself, with no switch and no foot, such as a proposal that waits for approval. */
export const ReadOnly: Story = {
  render: () => (
    <RuleCard
      className='max-w-md'
      name='Warm the bathroom in the morning'
      enabled
      clauses={[{ kind: 'trigger', text: 'the time is 06:30 on a weekday' }, { kind: 'action', text: 'set the bathroom to 22 °C' }]}
    />
  ),
}
