import { type FormEvent, type ReactNode, useState } from 'react'
import { Button } from '../button'
import { Switch } from '../choice'
import { cn } from '../../class-names'
import { Alert } from '../feedback'
import { Field, Input, NumberInput, PasswordInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea, useFieldControl } from '../field'
import type { SchemaField, SchemaValue, SchemaValues } from './schema-field.contract'
import { initialSchemaValues, missingRequired } from './schema-values.mapper'

/** Props of {@link SchemaForm}. */
export interface SchemaFormProps {
  /** The fields, in order. */
  fields:           readonly SchemaField[]
  /** Values the app already has, by field name. They are read once, when the form mounts: give the form a `key` to start again. */
  values?:          Readonly<SchemaValues>
  /** Called with one value for each field when the person sends a form with every required field filled. */
  onSubmit:         (values: SchemaValues) => void
  /** An error for each field, by field name, such as what the device answered. */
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
  const [missing, setMissing] = useState<readonly string[]>([])
  const set = (name: string, value: SchemaValue): void => {
    setCurrent((before) => ({ ...before, [name]: value }))
    setMissing((before) => before.filter((entry) => entry !== name))
  }

  function submit (event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const empty = missingRequired(fields, current)
    setMissing(empty)
    if (empty.length === 0) onSubmit(current)
  }

  return (
    <form data-slot='schema-form' noValidate onSubmit={submit} className={cn('flex flex-col gap-4', className)}>
      {fields.map((field) => (
        <Field
          key={field.name}
          label={field.required && field.kind !== 'boolean' ? <>{field.label}<span aria-hidden='true' className='text-destructive'> *</span></> : field.label}
          hint={field.hint}
          error={errors?.[field.name] ?? (missing.includes(field.name) ? requiredMessage : undefined)}
          orientation={field.kind === 'boolean' ? 'horizontal' : 'vertical'}
        >
          {control(field, current[field.name] ?? null, set, busy)}
        </Field>
      ))}
      {error && <Alert tone='danger' title={error} />}
      <div className='flex flex-wrap justify-end gap-2'>
        {onBack && <Button type='button' variant='outline' disabled={busy} onClick={onBack}>{backLabel}</Button>}
        <Button type='submit' loading={busy}>{submitLabel}</Button>
      </div>
    </form>
  )
}

/**
 * Gives the control of one field.
 *
 * @param field - The field.
 * @param value - Its value now.
 * @param set - Stores a new value of a field.
 * @param disabled - Whether the form is busy.
 * @returns The control, which wires itself to the `Field` around it.
 */
function control (field: SchemaField, value: SchemaValue, set: (name: string, value: SchemaValue) => void, disabled: boolean): ReactNode {
  const text = typeof value === 'string' ? value : ''
  const shared = { name: field.name, disabled, required: field.required }
  switch (field.kind) {
    case 'boolean': { return <FieldSwitch name={field.name} checked={value === true} disabled={disabled} onCheckedChange={(checked) => { set(field.name, checked) }} /> }
    case 'number': { return <NumberInput {...shared} value={typeof value === 'number' ? value : null} min={field.min} max={field.max} step={field.step} onValueChange={(next) => { set(field.name, next) }} /> }
    case 'password': { return <PasswordInput {...shared} value={text} placeholder={field.placeholder} autoComplete='off' onChange={(event) => { set(field.name, event.target.value) }} /> }
    case 'multiline': { return <Textarea {...shared} value={text} placeholder={field.placeholder} onChange={(event) => { set(field.name, event.target.value) }} /> }
    case 'select': {
      return (
        <Select name={field.name} value={text} disabled={disabled} onValueChange={(next) => { set(field.name, next) }}>
          <SelectTrigger><SelectValue placeholder={field.placeholder} /></SelectTrigger>
          <SelectContent>{(field.options ?? []).map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
        </Select>
      )
    }
    case 'text': { return <Input {...shared} value={text} placeholder={field.placeholder} onChange={(event) => { set(field.name, event.target.value) }} /> }
  }
}

/**
 * A switch that takes the id and the description of the `Field` around it, so the field's label names it.
 *
 * @param props - The name, the state, the disabled state and the change handler.
 * @returns The switch.
 */
function FieldSwitch (props: { name: string, checked: boolean, disabled: boolean, onCheckedChange: (checked: boolean) => void }) {
  return <Switch {...useFieldControl()} {...props} />
}
