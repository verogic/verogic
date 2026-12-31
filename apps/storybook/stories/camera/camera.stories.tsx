import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button, CameraGrid, CameraTile, FootageTimeline, List, ListItem, Stack } from '@verogic/react'
import { Download, Lock, Maximize2, Volume2 } from 'lucide-react'

const meta = {
  title:   'Shared/Camera',
  globals: { product: 'homgic' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/**
 * A drawn picture that stands in for a camera stream.
 *
 * @param sky - The colour of the top of the picture.
 * @param ground - The colour of the bottom of the picture.
 * @returns The picture as a data URL.
 */
function picture (sky: string, ground: string): string {
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 90'><rect width='160' height='90' fill='${sky}'/><rect y='58' width='160' height='32' fill='${ground}'/><rect x='96' y='30' width='34' height='40' fill='#00000055'/></svg>`)}`
}

const DOOR = <img src={picture('#51708f', '#3b4a3a')} alt='' />
const GARDEN = <img src={picture('#6f8fa8', '#4c6b3f')} alt='' />
const ACTIONS = (
  <>
    <Button variant='ghost' size='icon-sm' aria-label='Sound'><Volume2 /></Button>
    <Button variant='ghost' size='icon-sm' aria-label='Full screen'><Maximize2 /></Button>
  </>
)

/** One tile in each state: live, recording, connecting and offline. */
export const Tile: Story = {
  render: () => (
    <CameraGrid columns={2}>
      <CameraTile name='Front door' time='14:02:31' actions={ACTIONS}>{DOOR}</CameraTile>
      <CameraTile name='Garden' state='recording' time='14:02:31' actions={ACTIONS}>{GARDEN}</CameraTile>
      <CameraTile name='Garage' state='loading' />
      <CameraTile name='Side gate' state='offline' message='No signal since 13:40' />
    </CameraGrid>
  ),
}

/** The grid takes its columns from the number of cameras. A click on a tile opens that camera. */
export const Grid: Story = {
  render: function GridStory () {
    const [open, setOpen] = useState('Front door')
    const cameras = ['Front door', 'Garden', 'Garage', 'Side gate', 'Driveway']

    return (
      <CameraGrid>
        {cameras.map((name, index) => (
          <CameraTile key={name} name={name} state={index === 1 ? 'recording' : 'live'} selected={open === name} onSelect={() => { setOpen(name) }}>
            {index % 2 === 0 ? DOOR : GARDEN}
          </CameraTile>
        ))}
      </CameraGrid>
    )
  },
}

const FROM = new Date(2026, 11, 26, 8)
const TO = new Date(2026, 11, 26, 20)
const hour = (value: number, minute = 0): Date => new Date(2026, 11, 26, value, minute)
const SPANS = [{ start: hour(8), end: hour(11, 20) }, { start: hour(11, 40), end: hour(14) }, { start: hour(14), end: hour(14, 30), protected: true }, { start: hour(14, 30), end: hour(19, 10) }]
const EVENTS = [{ time: hour(9, 12), label: 'Motion' }, { time: hour(14, 10), label: 'Doorbell', tone: 'alert' as const }, { time: hour(17, 45), label: 'Motion' }]

/** The footage of a day with a scrubber: drag the track, use the arrow keys, or pick an event mark. The amber stretch is protected. */
export const Footage: Story = {
  render: function FootageStory () {
    const [position, setPosition] = useState(() => hour(14, 10))

    return (
      <Stack className='max-w-3xl'>
        <CameraTile name='Front door' state='recording' time={position.toLocaleTimeString('en-GB')}>{DOOR}</CameraTile>
        <FootageTimeline from={FROM} to={TO} spans={SPANS} events={EVENTS} position={position} onPositionChange={setPosition} step={30} />
        <Stack direction='row' gap='sm'>
          <Button variant='outline'><Lock />Protect this clip</Button>
          <Button variant='outline'><Download />Export</Button>
        </Stack>
      </Stack>
    )
  },
}

/** The timeline with the motion and the sound in their own colours, and a clip that the person selects with two handles. */
export const TimelineWithMoments: Story = {
  render: function TimelineWithMomentsStory () {
    const [position, setPosition] = useState(new Date(2026, 11, 26, 12, 40))
    const [clip, setClip] = useState({ start: new Date(2026, 11, 26, 12, 35), end: new Date(2026, 11, 26, 13, 5) })
    const time = (hour: number, minute: number): Date => new Date(2026, 11, 26, hour, minute)

    return (
      <Stack className='max-w-3xl'>
        <FootageTimeline
          from={time(8, 10)}
          to={time(16, 10)}
          spans={[{ start: time(8, 10), end: time(11, 0) }, { start: time(11, 0), end: time(11, 40), protected: true }, { start: time(11, 50), end: time(16, 10) }]}
          moments={[
            { start: time(8, 40), end: time(8, 52), kind: 'motion' },
            { start: time(8, 44), end: time(8, 48), kind: 'sound' },
            { start: time(11, 10), end: time(11, 25), kind: 'motion' },
            { start: time(12, 38), end: time(13, 0), kind: 'motion' },
            { start: time(12, 50), end: time(13, 20), kind: 'sound' },
            { start: time(15, 2), end: time(15, 3), kind: 'sound' },
          ]}
          legend={{ footage: 'Footage', motion: 'Movement', sound: 'Sound', protected: 'Protected' }}
          position={position}
          onPositionChange={setPosition}
          selection={clip}
          onSelectionChange={setClip}
        />
      </Stack>
    )
  },
}

/** The clips of a camera, as a List, with the protect and export actions of each clip. */
export const Clips: Story = {
  render: () => (
    <List dividers className='max-w-xl'>
      <ListItem title='Doorbell' description='Front door · today 14:10 · 30 s' start={<Lock />} end={<Button variant='ghost' size='icon-sm' aria-label='Export Doorbell'><Download /></Button>} />
      <ListItem title='Motion' description='Garden · today 09:12 · 48 s' end={<><Button variant='ghost' size='icon-sm' aria-label='Protect Motion'><Lock /></Button><Button variant='ghost' size='icon-sm' aria-label='Export Motion'><Download /></Button></>} />
    </List>
  ),
}
