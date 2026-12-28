import type { ReactNode } from 'react'

/**
 * The value of one field of a schema form. Null is an empty number, file or optional group. A `multiselect` gives a
 * list, a `file` gives the file, and a `group` gives the values of its own fields.
 */
export type SchemaValue = string | number | boolean | null | readonly string[] | File | SchemaValues

/** The values of a schema form, by field name. */
export interface SchemaValues { [name: string]: SchemaValue }

/** One choice of a `select` or `multiselect` field. */
export interface SchemaOption {
  value: string
  label: string
}

/**
 * One field of a form that a program describes, such as a step of a device setup. The kind sets the control:
 * `text` an input, `password` an input with a show button, `number` a number input with step buttons, `boolean` a
 * switch, `select` a list of options, `multiselect` a list that takes several options, `multiline` a text area,
 * `time` a time of the day, `file` a file of the person, `picture` an image without a value, such as a QR code to
 * scan, and `group` a set of fields with one name.
 */
export interface SchemaField {
  /** The key of the value in the result. */
  name:          string
  /** The visible label. */
  label:         string
  /** The kind of control. */
  kind:          'text' | 'password' | 'number' | 'boolean' | 'select' | 'multiselect' | 'multiline' | 'time' | 'file' | 'picture' | 'group'
  /**
   * True when the form cannot be sent without a value. A boolean field is never required. An optional group asks for
   * its required fields only when the person fills one of its fields.
   */
  required?:     boolean
  /** Helper copy under the control. */
  hint?:         ReactNode
  /** The placeholder of a text, password, multiline or select field. */
  placeholder?:  string
  /** The first value, when the form gets no value for the field. */
  defaultValue?: SchemaValue
  /** The choices of a `select` or `multiselect` field. A long list of a `select` gets a search box. */
  options?:      readonly SchemaOption[]
  /** True when a `select` or `multiselect` field also takes text that is not in its options. */
  allowCustom?:  boolean
  /** The lowest value of a `number` field. */
  min?:          number
  /** The highest value of a `number` field. */
  max?:          number
  /** The step of a `number` field, or of a `time` field in seconds: below 60 it also asks for the seconds. */
  step?:         number
  /** The files that a `file` field takes, as the `accept` of a file input, such as `.pem,.crt`. */
  accept?:       string
  /** The address of the image of a `picture` field. */
  src?:          string
  /** The fields of a `group` field. */
  fields?:       readonly SchemaField[]
  /** True to put the fields of a `group` side by side, such as the hours and the minutes of a duration. */
  inline?:       boolean
  /** True to fold a `group` until the person opens it, such as advanced settings. */
  collapsed?:    boolean
}
