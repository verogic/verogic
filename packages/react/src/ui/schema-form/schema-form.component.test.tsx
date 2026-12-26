import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { SchemaField } from './schema-field.contract'
import { SchemaForm } from './schema-form.component'

const fields: SchemaField[] = [
  { name: 'host', label: 'Address', kind: 'text', required: true, hint: 'The IP address of the inverter.' },
  { name: 'port', label: 'Port', kind: 'number', required: true, defaultValue: 502, min: 1, max: 65_535 },
  { name: 'password', label: 'Password', kind: 'password' },
  { name: 'secure', label: 'Use TLS', kind: 'boolean' },
  { name: 'note', label: 'Note', kind: 'multiline' },
]

describe('SchemaForm', () => {
  it('makes one labelled control for each field, with the defaults', () => {
    render(<SchemaForm fields={fields} onSubmit={() => {}} />)

    expect(screen.getByRole('textbox', { name: /Address/ })).toHaveAccessibleDescription('The IP address of the inverter.')
    expect(screen.getByRole('spinbutton', { name: /Port/ })).toHaveValue('502')
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('switch', { name: 'Use TLS' })).not.toBeChecked()
    expect(screen.getByRole('textbox', { name: 'Note' })).toBeInTheDocument()
  })

  it('sends one value for each field', async () => {
    const onSubmit = jest.fn()
    render(<SchemaForm fields={fields} values={{ note: 'Roof' }} onSubmit={onSubmit} submitLabel='Connect' />)
    await userEvent.type(screen.getByRole('textbox', { name: /Address/ }), '192.168.1.20')
    await userEvent.type(screen.getByLabelText('Password'), 'secret')
    await userEvent.click(screen.getByRole('switch', { name: 'Use TLS' }))
    await userEvent.click(screen.getByRole('button', { name: 'Connect' }))

    expect(onSubmit).toHaveBeenCalledWith({ host: '192.168.1.20', port: 502, password: 'secret', secure: true, note: 'Roof' })
  })

  it('does not send while a required field is empty, and clears the error when the person fills it', async () => {
    const onSubmit = jest.fn()
    render(<SchemaForm fields={fields} onSubmit={onSubmit} requiredMessage='Enter the address.' />)
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('textbox', { name: /Address/ })).toBeInvalid()
    expect(screen.getByText('Enter the address.')).toBeInTheDocument()

    await userEvent.type(screen.getByRole('textbox', { name: /Address/ }), 'a')

    expect(screen.queryByText('Enter the address.')).not.toBeInTheDocument()
  })

  it('shows the errors of the app for a field and for the step', () => {
    render(<SchemaForm fields={fields} onSubmit={() => {}} errors={{ port: 'The port is closed.' }} error='The device did not answer.' />)

    expect(screen.getByRole('spinbutton', { name: /Port/ })).toBeInvalid()
    expect(screen.getByText('The port is closed.')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('The device did not answer.')
  })

  it('turns the fields and the buttons off while busy', () => {
    render(<SchemaForm fields={fields} onSubmit={() => {}} onBack={() => {}} busy />)

    expect(screen.getByRole('textbox', { name: /Address/ })).toBeDisabled()
    expect(screen.getByRole('switch', { name: 'Use TLS' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
  })

  it('goes a step back with the back button, which is there only with a handler', async () => {
    const onBack = jest.fn()
    const { rerender } = render(<SchemaForm fields={fields} onSubmit={() => {}} />)

    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument()

    rerender(<SchemaForm fields={fields} onSubmit={() => {}} onBack={onBack} backLabel='Previous' />)
    await userEvent.click(screen.getByRole('button', { name: 'Previous' }))

    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('offers the options of a select field', () => {
    render(<SchemaForm fields={[{ name: 'mode', label: 'Mode', kind: 'select', placeholder: 'Choose a mode', options: [{ value: 'tcp', label: 'TCP' }, { value: 'rtu', label: 'Serial' }] }]} values={{ mode: 'tcp' }} onSubmit={() => {}} />)

    expect(screen.getByRole('combobox', { name: 'Mode' })).toHaveTextContent('TCP')
  })
})
