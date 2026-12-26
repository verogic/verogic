import type { SchemaField, SchemaValue, SchemaValues } from './schema-field.contract'

/**
 * Gives the value that an empty field of a kind has.
 *
 * @param kind - The kind of field.
 * @returns False for a boolean, null for a number and an empty string for the other kinds.
 */
function emptyValue (kind: SchemaField['kind']): SchemaValue {
  if (kind === 'boolean') return false

  return kind === 'number' ? null : ''
}

/**
 * Builds the first values of a schema form: the given value of each field, else its default, else an empty value
 * of its kind. Values of names that are not in the schema are left out.
 *
 * @param fields - The fields of the form.
 * @param values - Values the app already has, such as a saved setup.
 * @returns One value for each field.
 */
export function initialSchemaValues (fields: readonly SchemaField[], values: Readonly<SchemaValues> = {}): SchemaValues {
  return Object.fromEntries(fields.map((field) => [field.name, values[field.name] ?? field.defaultValue ?? emptyValue(field.kind)]))
}

/**
 * Lists the required fields that have no value. A text of spaces only counts as empty.
 *
 * @param fields - The fields of the form.
 * @param values - The values now.
 * @returns The names of the required fields without a value, in the order of the schema.
 */
export function missingRequired (fields: readonly SchemaField[], values: Readonly<SchemaValues>): string[] {
  return fields
    .filter((field) => {
      const value = values[field.name]

      return field.required === true && field.kind !== 'boolean' && (value === null || value === undefined || (typeof value === 'string' && value.trim() === ''))
    })
    .map((field) => field.name)
}
