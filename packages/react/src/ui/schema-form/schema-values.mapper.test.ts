import type { SchemaField } from './schema-field.contract'
import { initialSchemaValues, missingRequired } from './schema-values.mapper'

const fields: SchemaField[] = [
  { name: 'host', label: 'Address', kind: 'text', required: true },
  { name: 'port', label: 'Port', kind: 'number', required: true, defaultValue: 502 },
  { name: 'secure', label: 'Use TLS', kind: 'boolean', required: true },
  { name: 'note', label: 'Note', kind: 'multiline' },
]

describe('initialSchemaValues', () => {
  it('takes the given value, then the default, then an empty value of the kind', () => {
    expect(initialSchemaValues(fields, { host: '192.168.1.20', extra: 'x' })).toEqual({ host: '192.168.1.20', port: 502, secure: false, note: '' })
  })

  it('gives an empty number field null', () => {
    expect(initialSchemaValues([{ name: 'unit', label: 'Unit', kind: 'number' }])).toEqual({ unit: null })
  })
})

describe('missingRequired', () => {
  it('lists the required fields without a value, and never a boolean', () => {
    expect(missingRequired(fields, { host: '  ', port: null, secure: false, note: '' })).toEqual(['host', 'port'])
  })

  it('lists nothing when every required field has a value', () => {
    expect(missingRequired(fields, { host: 'inverter.local', port: 0, secure: false, note: '' })).toEqual([])
  })
})
