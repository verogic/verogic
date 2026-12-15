import type { Meta, StoryObj } from '@storybook/react-vite'
import { Copy, Search, X } from 'lucide-react'
import { Field } from '@verogic/react'
import { Input } from '@verogic/react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@verogic/react'
import { Textarea } from '@verogic/react'
import { NumberInput, PasswordInput, PasswordStrength, type PasswordScore } from '@verogic/react'
import { Button, Editable, InputAddon, InputGroup, PinInput, Switch, TimeInput } from '@verogic/react'
import { useState } from 'react'

const meta = {
  title:     'Primitives/Field',
  component: Field,
  args:      { label: 'Start URL', hint: 'pargic opens this page first.', error: '', children: null },
  render:    (args) => <div className='max-w-sm'><Field {...args}><Input defaultValue='https://supplier.example/invoices' /></Field></div>,
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

/** A field with a hint. Set an error in the controls to see the invalid state. */
export const Playground: Story = {}

/** Input, textarea, select and a search input, with hint and error states. */
export const Controls: Story = {
  render: () => (
    <div className='grid max-w-2xl grid-cols-2 gap-4'>
      <Field label='API key name' error='Use letters, digits and dashes only.'><Input defaultValue='prod key' /></Field>
      <Field label='Search'><Input placeholder='Find' startIcon={<Search />} /></Field>
      <Field label='Format'>
        <Select defaultValue='csv'>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value='csv'>CSV</SelectItem>
            <SelectItem value='json'>JSON Lines</SelectItem>
            <SelectItem value='parquet'>Parquet</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field label='Disabled'><Input disabled defaultValue='Read only' /></Field>
      <Field label='Notes' hint='Shown to the team on every run.' className='col-span-2'><Textarea placeholder='What this recipe collects' /></Field>
    </div>
  ),
}

/** Number inputs with step buttons: arrow keys step too, and typed text is clamped on blur. */
export const Numbers: Story = {
  render: () => (
    <div className='grid max-w-md grid-cols-2 gap-4'>
      <Field label='Woke up with' hint='Spoons'><NumberInput defaultValue={12} min={0} max={30} /></Field>
      <Field label='Servings'><NumberInput defaultValue={2} min={1} /></Field>
      <Field label='Ratio' hint='Steps of 0.1'><NumberInput defaultValue={0.5} step={0.1} min={0} max={1} /></Field>
      <Field label='Disabled'><NumberInput defaultValue={3} disabled /></Field>
    </div>
  ),
}

/**
 * A rough score for the story: one point each for length 8+, 12+, mixed case, and a digit or symbol.
 *
 * @param password - The typed password.
 * @returns The score from 0 to 4.
 */
function scorePassword (password: string): PasswordScore {
  if (password === '') return 0
  const points = [password.length >= 8, password.length >= 12, /[a-z]/.test(password) && /[A-Z]/.test(password), /[\d\W]/.test(password)].filter(Boolean).length

  return Math.max(1, points) as PasswordScore
}

const STRENGTH_WORDS = ['', 'Weak', 'Fair', 'Good', 'Strong'] as const

/** A password with a show button, and the strength meter under a new password. */
export const Passwords: Story = {
  render: function PasswordsStory () {
    const [password, setPassword] = useState('')
    const score = scorePassword(password)

    return (
      <div className='flex max-w-sm flex-col gap-4'>
        <Field label='Password'><PasswordInput defaultValue='correct horse' /></Field>
        <Field label='New master password' hint='It cannot be recovered.'>
          <PasswordInput value={password} onChange={(event) => { setPassword(event.target.value) }} />
        </Field>
        <PasswordStrength score={score} label={STRENGTH_WORDS[score]} />
      </div>
    )
  },
}

/** Start and end elements, and an input group with add-ons and an attached button. */
export const InputGroups: Story = {
  render: function Render () {
    const [query, setQuery] = useState('invoices')

    return (
      <div className='grid max-w-2xl grid-cols-2 gap-4'>
        <Field label='Search'>
          <Input
            startIcon={<Search />}
            value={query}
            endElement={query && <Button variant='ghost' size='icon-sm' aria-label='Clear' onClick={() => { setQuery('') }}><X /></Button>}
            onChange={(event) => { setQuery(event.target.value) }}
          />
        </Field>
        <Field label='Website'><InputGroup><InputAddon>https://</InputAddon><Input defaultValue='supplier.example' /></InputGroup></Field>
        <Field label='Weight' error='Use a weight above zero.'><InputGroup><Input defaultValue='0' /><InputAddon>kg</InputAddon></InputGroup></Field>
        <Field label='API key'>
          <InputGroup>
            <Input readOnly defaultValue='tk_live_8f2a…' />
            <Button variant='secondary'><Copy />Copy</Button>
          </InputGroup>
        </Field>
      </div>
    )
  },
}

/** A six-digit sign-in code. Paste a code into the first cell to fill them all. */
export const PinCodes: Story = {
  render: function Render () {
    const [done, setDone] = useState('')

    return (
      <div className='flex flex-col gap-4'>
        <Field label='Sign-in code' hint={done ? `Code ${done} sent.` : 'We sent a code to your email.'}><PinInput onComplete={setDone} /></Field>
        <Field label='Recovery key' error='The key is wrong.'><PinInput length={4} type='alphanumeric' mask /></Field>
      </div>
    )
  },
}

/** Text that people edit in place, and a time field. */
export const InPlaceAndTime: Story = {
  render: () => (
    <div className='grid max-w-2xl grid-cols-2 gap-4'>
      <Field label='Activity'><Editable defaultValue='Cook dinner' placeholder='Name the activity' /></Field>
      <Field label='Start time' hint='Your local time.'><TimeInput defaultValue='09:30' /></Field>
    </div>
  ),
}

/**
 * `orientation='horizontal'` puts the label at the start and the control at the end of one line, for short controls.
 * The label wraps; the control keeps its natural width, or the width its own `className` gives. The hint and the
 * error go under both. The frame is 320 px wide, the narrowest phone.
 *
 * ```tsx
 * <Field orientation='horizontal' label='Servings'><NumberInput defaultValue={2} min={1} /></Field>
 * ```
 */
export const Horizontal: Story = {
  parameters: { density: 'mob' },
  render:     () => (
    <div className='flex w-[320px] flex-col gap-5 border p-4'>
      <Field orientation='horizontal' label='Servings' hint='For the whole week.'><NumberInput defaultValue={2} min={1} /></Field>
      <Field orientation='horizontal' label='Format'>
        <Select defaultValue='csv'>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value='csv'>CSV</SelectItem>
            <SelectItem value='json'>JSON Lines</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field orientation='horizontal' label='Remind me every morning before the first meeting' error='Pick a time before 12:00.'><TimeInput defaultValue='13:30' /></Field>
      <Field orientation='horizontal' id='notify-failure' label='Notify on failure'><Switch id='notify-failure' defaultChecked /></Field>
      <Field orientation='horizontal' label='Name'><Input defaultValue='Weekly plan' className='w-36' /></Field>
    </div>
  ),
}
