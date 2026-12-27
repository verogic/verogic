import { type FormEvent, type ReactNode, useState } from 'react'
import { Button } from '../button'
import { cn } from '../../class-names'
import { Alert } from '../feedback'
import type { SchemaField, SchemaValues } from './schema-field.contract'
import { SchemaFields } from './schema-fields.component'
import { initialSchemaValues, missingRequired, sentValues } from './schema-values.mapper'

/** Props of {@link SchemaForm}. */
export interface SchemaFormProps {
  /** The fields, in order. */
  fields:           readonly SchemaField[]
  /** Values the app already has, by field name. They are read once, when the form mounts: give the form a `key` to start again. */
  values?:          Readonly<SchemaValues>
  /** Called with one value for each field when the person sends a form with every required field filled. */
  onSubmit:         (values: SchemaValues) => void
  /**
   * An error for each field, by field name, such as what the device answered. A field in a group has the name of the
   * group first, such as `place.latitude`.
   */
  errors?:          Readonly<Record<string, ReactNode>>
  /** An error for the whole step, shown above the buttons, such as "The device did not answer". */
  error?:           ReactNode
  /** True while the app sends the values: the send button shows a spinner and the fields are off. */
  busy?:            boolean
  /** The text of the send button. Default "Continue". */
  submitLabel?:     ReactNode
  /** Called for a step back. Without it, the form has no back button. */
  onBack?:          () => void
  /** The text of the back button. Default "Back". */
  backLabel?:       ReactNode
  /** The error of a required field without a value. Default "Enter a value.". */
  requiredMessage?: ReactNode
  className?:       string
}

/**
 * A form made from a list of fields that a program describes, for one step of a setup that the app does not know
 * in advance, such as the connection of a device. It keeps the values, checks the required fields when the person
 * sends it, and shows the errors that the app gives for a field or for the whole step. For a setup of several
 * steps, show a `Stepper` above it and give each step its own fields and a new `key`.
 *
 * @param props - The fields, the first values, the submit handler, the errors, the busy state and the button texts.
 * @returns The form.
 */
export function SchemaForm ({ fields, values, onSubmit, errors, error, busy = false, submitLabel = 'Continue', onBack, backLabel = 'Back', requiredMessage = 'Enter a value.', className }: SchemaFormProps) {
  const [current, setCurrent] = useState(() => initialSchemaValues(fields, values))
  const [asked, setAsked] = useState<readonly string[]>([])
  // The error of a required field goes away when the person fills it.
  const empty = missingRequired(fields, current)
  const missing = asked.filter((path) => empty.includes(path))

  function submit (event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    setAsked(empty)
    if (empty.length === 0) onSubmit(sentValues(fields, current))
  }

  return (
    <form data-slot='schema-form' noValidate onSubmit={submit} className={cn('flex flex-col gap-4', className)}>
      <SchemaFields
        fields={fields}
        values={current}
        errors={{ ...Object.fromEntries(missing.map((path) => [path, requiredMessage])), ...errors }}
        disabled={busy}
        onChange={(name, value) => { setCurrent((before) => ({ ...before, [name]: value })) }}
      />
      {error && <Alert tone='danger' title={error} />}
      <div className='flex flex-wrap justify-end gap-2'>
        {onBack && <Button type='button' variant='outline' disabled={busy} onClick={onBack}>{backLabel}</Button>}
        <Button type='submit' loading={busy}>{submitLabel}</Button>
      </div>
    </form>
  )
}
