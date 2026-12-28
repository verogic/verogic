import { ChevronDown } from 'lucide-react'
import { type ReactNode, useId, useState } from 'react'
import { Button } from '../button'
import { Switch } from '../choice'
import { cn } from '../../class-names'
import { Combobox, type ComboboxOption } from '../combobox'
import { Field, Input, NumberInput, PasswordInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea, TimeInput, useFieldControl } from '../field'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../layout'
import type { SchemaField, SchemaValue, SchemaValues } from './schema-field.contract'
import { groupValues } from './schema-values.mapper'

/** A `select` with more options than this gets a search box. */
const LONG_LIST = 12

/** Props of {@link SchemaFields}. */
export interface SchemaFieldsProps {
  /** The fields, in order. */
  fields:   readonly SchemaField[]
  /** The values now, by field name. */
  values:   Readonly<SchemaValues>
  /** The errors, by the path of the field in the form. */
  errors:   Readonly<Record<string, ReactNode>>
  /** True while the app sends the values. */
  disabled: boolean
  /** The path of the group around the fields, with a dot at its end. Default none. */
  prefix?:  string
  /** Called with the new value of a field. */
  onChange: (name: string, value: SchemaValue) => void
}

/**
 * The controls of the fields of a schema form, or of one of its groups.
 *
 * @param props - The fields, their values, their errors and the change handler.
 * @returns One control for each field.
 */
export function SchemaFields ({ fields, values, errors, disabled, prefix = '', onChange }: SchemaFieldsProps) {
  return fields.map((field) => {
    const path = `${prefix}${field.name}`
    const value = values[field.name] ?? null
    const set = (next: SchemaValue): void => { onChange(field.name, next) }
    if (field.kind === 'group') return <SchemaGroup key={path} field={field} path={path} value={value} errors={errors} disabled={disabled} onChange={set} />
    if (field.kind === 'picture') return <SchemaPicture key={path} field={field} />

    return (
      <Field
        key={path}
        label={field.required && field.kind !== 'boolean' ? <>{field.label}<span aria-hidden='true' className='text-destructive'> *</span></> : field.label}
        hint={field.hint}
        error={errors[path]}
        orientation={field.kind === 'boolean' ? 'horizontal' : 'vertical'}
      >
        {control(field, path, value, set, disabled)}
      </Field>
    )
  })
}

/** Props of {@link SchemaGroup}. */
interface SchemaGroupProps {
  /** The group. */
  field:    SchemaField
  /** Its path in the form. */
  path:     string
  /** Its values now. */
  value:    SchemaValue
  /** The errors, by the path of the field in the form. */
  errors:   Readonly<Record<string, ReactNode>>
  /** True while the app sends the values. */
  disabled: boolean
  /** Called with all values of the group. */
  onChange: (value: SchemaValue) => void
}

/**
 * A group of fields with one name. A folded group opens when the person opens it, or when one of its fields has an error.
 *
 * @param props - The group, its path, its values, the errors and the change handler.
 * @returns The group.
 */
function SchemaGroup ({ field, path, value, errors, disabled, onChange }: SchemaGroupProps) {
  const labelId = useId()
  const failed = Object.entries(errors).some(([key, error]) => key.startsWith(`${path}.`) && error !== undefined)
  const [open, setOpen] = useState(field.collapsed !== true || failed)
  const [didFail, setDidFail] = useState(failed)
  if (failed !== didFail) {
    setDidFail(failed)
    if (failed) setOpen(true)
  }
  const values = groupValues(value)
  const content = (
    <div className={cn('flex flex-col gap-4', field.inline && 'grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-3')}>
      <SchemaFields
        fields={field.fields ?? []}
        values={values}
        errors={errors}
        disabled={disabled}
        prefix={`${path}.`}
        onChange={(name, next) => { onChange({ ...values, [name]: next }) }}
      />
    </div>
  )
  const notes = (
    <>
      {field.hint && <p className='text-xs text-muted-foreground'>{field.hint}</p>}
      {errors[path] && <p role='alert' className='text-xs text-destructive'>{errors[path]}</p>}
    </>
  )

  return field.collapsed === undefined
    ? (
        <div role='group' aria-labelledby={labelId} data-slot='schema-group' className='flex flex-col gap-2'>
          <span id={labelId} className='text-sm font-medium'>{field.label}</span>
          {content}
          {notes}
        </div>
      )
    : (
        <Collapsible open={open} onOpenChange={setOpen} role='group' aria-labelledby={labelId} data-slot='schema-group'>
          <CollapsibleTrigger asChild>
            <Button type='button' variant='outline' className='w-full justify-between'>
              <span id={labelId}>{field.label}</span>
              <ChevronDown aria-hidden='true' className={cn('transition-transform motion-reduce:transition-none', open && 'rotate-180')} />
            </Button>
          </CollapsibleTrigger>
          {/* The panel cuts what is outside it, so the space at its sides keeps the focus ring of a control whole. */}
          <CollapsibleContent className='-mx-1 px-1'><div className='flex flex-col gap-3 pt-4 pb-1'>{notes}{content}</div></CollapsibleContent>
        </Collapsible>
      )
}

/**
 * A picture for the person, such as a QR code to scan. The white edge keeps a code readable in the dark mode.
 *
 * @param props - The field.
 * @returns The picture with its label and its hint.
 */
function SchemaPicture ({ field }: { field: SchemaField }) {
  return (
    <figure data-slot='schema-picture' className='flex flex-col items-center gap-2'>
      <img src={field.src} alt={field.label} className='size-64 rounded-md bg-white object-contain p-3' />
      {field.hint && <figcaption className='text-xs text-muted-foreground'>{field.hint}</figcaption>}
    </figure>
  )
}

/**
 * Gives the control of one field.
 *
 * @param field - The field.
 * @param path - Its path in the form.
 * @param value - Its value now.
 * @param set - Stores its new value.
 * @param disabled - Whether the form is busy.
 * @returns The control, which wires itself to the `Field` around it.
 */
function control (field: SchemaField, path: string, value: SchemaValue, set: (value: SchemaValue) => void, disabled: boolean): ReactNode {
  const text = typeof value === 'string' ? value : ''
  const shared = { name: path, disabled, required: field.required }
  const options = field.options ?? []
  const optionOf = (chosen: string): ComboboxOption => options.find((option) => option.value === chosen) ?? { value: chosen, label: chosen }
  const list = {
    options:      [...options],
    placeholder:  field.placeholder,
    disabled,
    createOption: field.allowCustom ? (typed: string) => ({ value: typed, label: typed }) : undefined,
  }
  switch (field.kind) {
    case 'boolean': { return <FieldSwitch name={path} checked={value === true} disabled={disabled} onCheckedChange={set} /> }
    case 'number': { return <NumberInput {...shared} value={typeof value === 'number' ? value : null} min={field.min} max={field.max} step={field.step} onValueChange={set} /> }
    case 'password': { return <PasswordInput {...shared} value={text} placeholder={field.placeholder} autoComplete='off' onChange={(event) => { set(event.target.value) }} /> }
    case 'multiline': { return <Textarea {...shared} value={text} placeholder={field.placeholder} onChange={(event) => { set(event.target.value) }} /> }
    case 'time': { return <TimeInput {...shared} value={text} step={field.step} onChange={(event) => { set(event.target.value) }} /> }
    case 'file': { return <Input {...shared} type='file' className='leading-[calc(var(--control-h)-2px)] file:me-2 file:h-full' accept={field.accept} onChange={(event) => { set(event.target.files?.[0] ?? null) }} /> }
    case 'multiselect': {
      return <Combobox multiple {...list} value={Array.isArray(value) ? value.map((chosen: string) => optionOf(chosen)) : []} onValueChange={(next) => { set(next.map((option) => option.value)) }} />
    }
    case 'select': {
      if (field.allowCustom || options.length > LONG_LIST) {
        return <Combobox {...list} value={text === '' ? null : optionOf(text)} onValueChange={(next) => { set(next?.value ?? '') }} />
      }

      return (
        <Select name={path} value={text} disabled={disabled} onValueChange={set}>
          <SelectTrigger><SelectValue placeholder={field.placeholder} /></SelectTrigger>
          <SelectContent>{options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
        </Select>
      )
    }
    default: { return <Input {...shared} value={text} placeholder={field.placeholder} onChange={(event) => { set(event.target.value) }} /> }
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
