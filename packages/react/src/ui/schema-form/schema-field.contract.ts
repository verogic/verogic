import type { ReactNode } from 'react'

/** The value of one field of a schema form. Null is an empty number field. */
export type SchemaValue = string | number | boolean | null

/** The values of a schema form, by field name. */
export type SchemaValues = Record<string, SchemaValue>

/** One choice of a `select` field. */
export interface SchemaOption {
  value: string
  label: string
}

/**
 * One field of a form that a program describes, such as a step of a device setup. The kind sets the control:
 * `text` an input, `password` an input with a show button, `number` a number input with step buttons, `boolean` a
 * switch, `select` a list of options and `multiline` a text area.
 */
export interface SchemaField {
  /** The key of the value in the result. */
  name:          string
  /** The visible label. */
  label:         string
  /** The kind of control. */
  kind:          'text' | 'password' | 'number' | 'boolean' | 'select' | 'multiline'
  /** True when the form cannot be sent without a value. A boolean field is never required. */
  required?:     boolean
  /** Helper copy under the control. */
  hint?:         ReactNode
  /** The placeholder of a text, password, multiline or select field. */
  placeholder?:  string
  /** The first value, when the form gets no value for the field. */
  defaultValue?: SchemaValue
  /** The choices of a `select` field. */
  options?:      readonly SchemaOption[]
  /** The lowest value of a `number` field. */
  min?:          number
  /** The highest value of a `number` field. */
  max?:          number
  /** The step of a `number` field. */
  step?:         number
}
