import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Alert, type SchemaField, SchemaForm, type SchemaValues, Stack, Stepper } from '@verogic/react'

const meta = {
  title:     'Primitives/Schema form',
  component: SchemaForm,
} satisfies Meta<typeof SchemaForm>

export default meta
type Story = StoryObj<typeof meta>

const CONNECTION: SchemaField[] = [
  { name: 'host', label: 'Address', kind: 'text', required: true, placeholder: '192.168.1.20', hint: 'The IP address or the host name of the device.' },
  { name: 'port', label: 'Port', kind: 'number', required: true, defaultValue: 502, min: 1, max: 65_535 },
  { name: 'mode', label: 'Connection', kind: 'select', required: true, placeholder: 'Choose a connection', options: [{ value: 'tcp', label: 'Network (TCP)' }, { value: 'serial', label: 'Serial cable' }] },
]

const ACCOUNT: SchemaField[] = [
  { name: 'user', label: 'User name', kind: 'text', required: true },
  { name: 'password', label: 'Password', kind: 'password', required: true },
  { name: 'readOnly', label: 'Read only', kind: 'boolean', defaultValue: true, hint: 'homgic then reads values and changes nothing on the device.' },
  { name: 'note', label: 'Note', kind: 'multiline', placeholder: 'Where is the device?' },
]

/** One control for each kind of field. Send it empty to see the required errors. */
export const Kinds: Story = { args: { fields: [...CONNECTION, ...ACCOUNT], onSubmit: () => {}, className: 'max-w-md' } }

/** While the app sends the values, the fields are off and the button shows a spinner. */
export const Busy: Story = { args: { fields: CONNECTION, values: { host: '192.168.1.20', mode: 'tcp' }, busy: true, onSubmit: () => {}, onBack: () => {}, className: 'max-w-md' } }

/** The errors that the app gives: one for a field and one for the whole step. */
export const Errors: Story = {
  args: { fields: CONNECTION, values: { host: '192.168.1.20', mode: 'tcp' }, errors: { port: 'The port is closed.' }, error: 'The device did not answer.', onSubmit: () => {}, className: 'max-w-md' },
}

/** A setup of two steps: a Stepper above the form, and a new `key` for each step. */
export const MultiStep: Story = {
  args:   { fields: CONNECTION, onSubmit: () => {} },
  render: function MultiStepStory () {
    const [step, setStep] = useState(0)
    const [values, setValues] = useState<SchemaValues>({})
    const steps = [CONNECTION, ACCOUNT]
    const next = (entered: SchemaValues): void => {
      setValues((before) => ({ ...before, ...entered }))
      setStep(step + 1)
    }

    return (
      <Stack gap='lg' className='max-w-md'>
        <Stepper steps={[{ title: 'Connection' }, { title: 'Account' }, { title: 'Done' }]} current={step} onStepSelect={setStep} />
        {step < steps.length
          ? <SchemaForm key={step} fields={steps[step] ?? []} values={values} onSubmit={next} onBack={step > 0 ? () => { setStep(step - 1) } : undefined} submitLabel={step === steps.length - 1 ? 'Add the device' : 'Continue'} />
          : <Alert tone='success' title='The device is added'>It shows on the Devices page.</Alert>}
      </Stack>
    )
  },
}
