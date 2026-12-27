import type { SchemaField, SchemaValue, SchemaValues } from './schema-field.contract'

/**
 * Reads a value as the values of a group.
 *
 * @param value - The value.
 * @returns The values of the group, or an empty object when the value is not one.
 */
export function groupValues (value: SchemaValue | undefined): SchemaValues {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof File) ? value as SchemaValues : {}
}

/**
 * Gives the value that an empty field has.
 *
 * @param field - The field.
 * @returns False for a boolean, an empty list for a multiselect, null for a number, a file and a picture, and an empty
 *   string for the other kinds.
 */
function emptyValue ({ kind }: SchemaField): SchemaValue {
  switch (kind) {
    case 'boolean': { return false }
    case 'multiselect': { return [] }
    case 'number':
    case 'file':
    case 'picture': { return null }
    default: { return '' }
  }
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
  return Object.fromEntries(fields.map((field) => {
    const value = values[field.name] ?? field.defaultValue

    return [field.name, field.kind === 'group' ? initialSchemaValues(field.fields ?? [], groupValues(value)) : value ?? emptyValue(field)]
  }))
}

/**
 * Tells whether a field has no value. A text of spaces only counts as empty, and so does a switch that is off.
 *
 * @param field - The field.
 * @param value - Its value now.
 * @returns True when the person gave nothing.
 */
function isEmpty (field: SchemaField, value: SchemaValue | undefined): boolean {
  if (field.kind === 'group') return (field.fields ?? []).every((child) => isEmpty(child, groupValues(value)[child.name]))
  if (typeof value === 'string') return value.trim() === ''

  return value === null || value === undefined || value === false || (Array.isArray(value) && value.length === 0)
}

/**
 * Lists the required fields that have no value. The fields of an optional group count only when one of them has a value.
 *
 * @param fields - The fields of the form.
 * @param values - The values now.
 * @returns The paths of the required fields without a value, in the order of the schema. The path of a field in a group
 *   has the name of the group first, such as `place.latitude`.
 */
export function missingRequired (fields: readonly SchemaField[], values: Readonly<SchemaValues>): string[] {
  const paths: string[] = []
  for (const field of fields) {
    const value = values[field.name]
    const counts = field.required === true
    if (field.kind === 'group') {
      if (counts || !isEmpty(field, value)) paths.push(...missingRequired(field.fields ?? [], groupValues(value)).map((path) => `${field.name}.${path}`))
    } else if (counts && field.kind !== 'boolean' && field.kind !== 'picture' && isEmpty(field, value)) paths.push(field.name)
  }

  return paths
}

/**
 * Prepares the values for the app: an optional group without a value becomes null, and a picture has no value.
 *
 * @param fields - The fields of the form.
 * @param values - The values now.
 * @returns The values to send.
 */
export function sentValues (fields: readonly SchemaField[], values: Readonly<SchemaValues>): SchemaValues {
  return Object.fromEntries(fields.filter((field) => field.kind !== 'picture').map((field) => {
    const value = values[field.name] ?? null
    if (field.kind !== 'group') return [field.name, value]

    return [field.name, field.required !== true && isEmpty(field, value) ? null : sentValues(field.fields ?? [], groupValues(value))]
  }))
}
