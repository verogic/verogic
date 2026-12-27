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

/** A picture that stands for a code to scan. */
const CODE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5 5"><path d="M0 0h2v2H0zM3 0h2v2H3zM0 3h2v2H0zM3 3h1v1H3zM4 4h1v1H4z"/></svg>')}`

/** The kinds for a set-up with more than plain values: long and open lists, a time, a file, a picture and groups. */
const DETAILS: SchemaField[] = [
  { name: 'code', label: 'Scan this code', kind: 'picture', hint: 'Open the app of the maker and scan the code.', src: CODE },
  { name: 'rooms', label: 'Rooms', kind: 'multiselect', options: ['Hall', 'Kitchen', 'Attic'].map((label) => ({ value: label.toLowerCase(), label })), defaultValue: ['hall'] },
  { name: 'port', label: 'Serial port', kind: 'select', allowCustom: true, placeholder: 'Choose or type a port', options: [{ value: 'COM3', label: 'COM3 (USB meter)' }], required: true },
  { name: 'start', label: 'Start', kind: 'time', defaultValue: '08:30' },
  { name: 'key', label: 'Key file', kind: 'file', accept: '.pem,.crt' },
  {
    name: 'place', label: 'Place', kind: 'group', inline: true, fields: [{ name: 'latitude', label: 'Latitude', kind: 'number', step: 0.1, required: true }, { name: 'longitude', label: 'Longitude', kind: 'number', step: 0.1, required: true }],
  },
  { name: 'more', label: 'Advanced settings', kind: 'group', required: true, collapsed: true, fields: [{ name: 'timeout', label: 'Timeout', kind: 'number', defaultValue: 30 }] },
]

/** The kinds with more than plain values. */
export const Details: Story = { args: { fields: DETAILS, onSubmit: () => {}, className: 'max-w-md' } }
