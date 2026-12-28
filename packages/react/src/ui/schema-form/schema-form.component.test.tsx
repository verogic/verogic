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

  it('takes several choices, text that is not in the list, a time and a file', async () => {
    const onSubmit = jest.fn()
    const file = new File(['key'], 'key.pem')
    render(
      <SchemaForm
        fields={[
          { name: 'rooms', label: 'Rooms', kind: 'multiselect', options: [{ value: 'hall', label: 'Hall' }, { value: 'attic', label: 'Attic' }] },
          { name: 'port', label: 'Port', kind: 'select', allowCustom: true, options: [{ value: 'COM1', label: 'COM1' }] },
          { name: 'start', label: 'Start', kind: 'time' },
          { name: 'key', label: 'Key file', kind: 'file', accept: '.pem' },
          { name: 'code', label: 'Scan this code', kind: 'picture', src: 'data:image/svg+xml,x' },
        ]}
        onSubmit={onSubmit}
      />,
    )
    await userEvent.type(screen.getByRole('combobox', { name: 'Rooms' }), 'att{Enter}')
    await userEvent.type(screen.getByRole('combobox', { name: 'Port' }), 'COM7{Enter}')
    await userEvent.type(screen.getByLabelText('Start'), '08:30')
    await userEvent.upload(screen.getByLabelText('Key file'), file)
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(screen.getByRole('img', { name: 'Scan this code' })).toBeInTheDocument()
    expect(onSubmit).toHaveBeenCalledWith({ rooms: ['attic'], port: 'COM7', start: '08:30', key: file })
  })

  it('gives a long list a search box', () => {
    const options = Array.from({ length: 13 }, (_, index) => ({ value: String(index), label: `Country ${index}` }))
    render(<SchemaForm fields={[{ name: 'country', label: 'Country', kind: 'select', options, defaultValue: '3' }]} onSubmit={() => {}} />)

    expect(screen.getByRole('combobox', { name: 'Country' })).toHaveValue('Country 3')
  })

  describe('a group', () => {
    const place: SchemaField = {
      name: 'place', label: 'Place', kind: 'group', inline: true, fields: [{ name: 'latitude', label: 'Latitude', kind: 'number', required: true }, { name: 'longitude', label: 'Longitude', kind: 'number', required: true }],
    }

    it('gives its values under its own name', async () => {
      const onSubmit = jest.fn()
      render(<SchemaForm fields={[{ ...place, defaultValue: { latitude: 1 } }]} onSubmit={onSubmit} />)
      await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

      expect(onSubmit).not.toHaveBeenCalled()
      expect(screen.getByRole('spinbutton', { name: /Longitude/ })).toBeInvalid()

      await userEvent.type(screen.getByRole('spinbutton', { name: /Longitude/ }), '2')
      await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

      expect(onSubmit).toHaveBeenCalledWith({ place: { latitude: 1, longitude: 2 } })
    })

    it('is null when it is optional and empty', async () => {
      const onSubmit = jest.fn()
      render(<SchemaForm fields={[place]} onSubmit={onSubmit} />)
      await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

      expect(onSubmit).toHaveBeenCalledWith({ place: null })
    })

    it('stays folded until the person opens it or one of its fields has an error', async () => {
      const advanced: SchemaField = { name: 'more', label: 'Advanced', kind: 'group', required: true, collapsed: true, fields: [{ name: 'port', label: 'Port', kind: 'number' }] }
      const { rerender } = render(<SchemaForm fields={[advanced]} onSubmit={() => {}} />)

      expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument()

      rerender(<SchemaForm fields={[advanced]} errors={{ 'more.port': 'The port is closed.' }} onSubmit={() => {}} />)

      expect(await screen.findByRole('spinbutton', { name: 'Port' })).toBeInvalid()

      await userEvent.click(screen.getByRole('button', { name: 'Advanced' }))

      expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument()
    })
  })
})
