import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Card, CardGrid, Field, FormRow, Input, NumberInput, Stack } from '@verogic/react'

const meta = {
  title: 'Primitives/Grid',
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** A grid of cards. The number of columns follows the width of the grid: make the window narrow to see it change. */
export const Cards: Story = {
  render: () => (
    <CardGrid>
      {['Solar', 'Home', 'Grid', 'Car', 'Battery'].map((name) => <Card key={name} className='p-4'>{name}</Card>)}
    </CardGrid>
  ),
}

/** The three smallest column widths: small tiles, stat cards and wide cards. */
export const ColumnWidths: Story = {
  render: () => (
    <Stack gap='lg'>
      {(['sm', 'md', 'lg'] as const).map((min) => (
        <CardGrid key={min} min={min}>
          {[1, 2, 3, 4].map((card) => <Card key={card} className='p-4'>min {min}</Card>)}
        </CardGrid>
      ))}
    </Stack>
  ),
}

/** Fields side by side. They line up at the top, so the hint under one field does not move the other. */
export const FieldsInARow: Story = {
  render: () => (
    <Stack className='max-w-md'>
      <Field label='Address'><Input placeholder='192.168.1.20' /></Field>
      <FormRow>
        <Field label='Port' hint='Modbus uses 502.'><NumberInput defaultValue={502} /></Field>
        <Field label='Unit'><NumberInput defaultValue={1} /></Field>
      </FormRow>
      <Stack direction='row' gap='sm' justify='end'>
        <Button variant='outline'>Remove</Button>
        <Button>Save</Button>
      </Stack>
    </Stack>
  ),
}

/** A column and a row of the same children, with each gap. */
export const Stacks: Story = {
  render: () => (
    <Stack gap='lg'>
      {(['xs', 'sm', 'md', 'lg'] as const).map((gap) => (
        <Stack key={gap} direction='row' gap={gap}>
          <Button variant='outline'>gap {gap}</Button>
          <Button variant='outline'>Two</Button>
          <Button variant='outline'>Three</Button>
        </Stack>
      ))}
    </Stack>
  ),
}
