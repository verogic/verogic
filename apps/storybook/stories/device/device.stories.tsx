import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import {
  Button,
  ButtonGroup,
  Card,
  CardContent,
  CardGrid,
  CardHeader,
  CardTitle,
  ColorSwatchPicker,
  DeviceTile,
  Field,
  HueSlider,
  MediaControls,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SetpointControl,
  Slider,
  Stack,
  Switch,
} from '@verogic/react'
import { BatteryCharging, Blinds, Lightbulb, Plug, Router, Speaker, Sun, Thermometer, Tv } from 'lucide-react'

const meta = {
  title:      'Shared/Device',
  parameters: { density: 'desk' },
  globals:    { product: 'homgic' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Device tiles in a card grid: a link to the device page, a quick control, an active one and one that is offline. */
export const Tiles: Story = {
  render: function TilesStory () {
    const [lamp, setLamp] = useState(true)
    const [plug, setPlug] = useState(false)

    return (
      <CardGrid>
        <DeviceTile name='Living room lamp' state={lamp ? 'On · 60 %' : 'Off'} icon={<Lightbulb />} active={lamp} href='#lamp' control={<Switch checked={lamp} onCheckedChange={setLamp} aria-label='Living room lamp' />} />
        <DeviceTile name='Desk plug' state={plug ? 'On · 42 W' : 'Off'} icon={<Plug />} active={plug} href='#plug' control={<Switch checked={plug} onCheckedChange={setPlug} aria-label='Desk plug' />} />
        <DeviceTile name='Solar inverter' state='1.8 kW' icon={<Sun />} active href='#solar' />
        <DeviceTile name='Car charger' state='Charging · 7.2 kW' icon={<BatteryCharging />} active onSelect={() => {}} />
        <DeviceTile name='Hall thermostat' state='21.5 °C' icon={<Thermometer />} />
        <DeviceTile name='Router' state='Offline' icon={<Router />} unavailable />
      </CardGrid>
    )
  },
}

/** A light: on and off, brightness, a preset colour and a free colour. */
export const Light: Story = {
  render: function LightStory () {
    const [on, setOn] = useState(true)
    const [colour, setColour] = useState('#ffd27a')

    return (
      <Card className='max-w-sm'>
        <CardHeader className='flex-row items-center justify-between'><CardTitle>Living room lamp</CardTitle><Switch checked={on} onCheckedChange={setOn} aria-label='Living room lamp' /></CardHeader>
        <CardContent>
          <Stack>
            <Field label='Brightness'><Slider defaultValue={[60]} showValue formatValue={(value) => `${String(value)} %`} disabled={!on} aria-label='Brightness' /></Field>
            <Field label='Colour'>
              <ColorSwatchPicker
                aria-label='Colour'
                value={colour}
                onValueChange={setColour}
                disabled={!on}
                colors={[{ value: '#ffd27a', label: 'Warm white' }, { value: '#ffffff', label: 'White' }, { value: '#cfe4ff', label: 'Cool white' }, { value: '#ff6b6b', label: 'Red' }, { value: '#5ad17a', label: 'Green' }, { value: '#6ba8ff', label: 'Blue' }]}
              />
            </Field>
            <Field label='Any colour'><HueSlider defaultValue={210} disabled={!on} aria-label='Any colour' /></Field>
          </Stack>
        </CardContent>
      </Card>
    )
  },
}

/** A thermostat: the target with minus and plus, the reading now and the mode. */
export const Thermostat: Story = {
  render: function ThermostatStory () {
    const [target, setTarget] = useState(21)

    return (
      <Card className='max-w-sm'>
        <CardHeader><CardTitle>Hall thermostat</CardTitle></CardHeader>
        <CardContent>
          <Stack align='center'>
            <SetpointControl label='Target temperature' value={target} onValueChange={setTarget} min={5} max={30} unit='°C' current='Now 20.5 °C' />
            <SegmentedControl defaultValue='heat' aria-label='Mode'>
              <SegmentedControlItem value='off'>Off</SegmentedControlItem>
              <SegmentedControlItem value='heat'>Heat</SegmentedControlItem>
              <SegmentedControlItem value='auto'>Auto</SegmentedControlItem>
            </SegmentedControl>
          </Stack>
        </CardContent>
      </Card>
    )
  },
}

/** The same control for the limit of a car charger, in whole amperes, and turned off for a device that does not answer. */
export const SetpointStates: Story = {
  render: function SetpointStatesStory () {
    const [limit, setLimit] = useState(16)

    return (
      <Stack gap='lg' align='start'>
        <SetpointControl label='Charge limit' value={limit} onValueChange={setLimit} min={6} max={16} step={1} unit='A' current='At its highest value' />
        <SetpointControl label='Target temperature' value={19.5} onValueChange={() => {}} unit='°C' current='The thermostat does not answer' disabled />
      </Stack>
    )
  },
}

/** A cover, such as a blind: open, stop and close, and the position. These are existing parts in a Stack. */
export const Cover: Story = {
  render: () => (
    <Card className='max-w-sm'>
      <CardHeader className='flex-row items-center gap-2'><Blinds className='size-4 text-muted-foreground' /><CardTitle>Bedroom blind</CardTitle></CardHeader>
      <CardContent>
        <Stack>
          <ButtonGroup label='Bedroom blind'><Button variant='outline'>Open</Button><Button variant='outline'>Stop</Button><Button variant='outline'>Close</Button></ButtonGroup>
          <Field label='Position'><Slider defaultValue={[40]} showValue formatValue={(value) => `${String(value)} % open`} aria-label='Position' /></Field>
        </Stack>
      </CardContent>
    </Card>
  ),
}

/** A speaker with every function: what plays, the progress, the transport and the volume. */
export const MediaPlayer: Story = {
  render: function MediaPlayerStory () {
    const [playing, setPlaying] = useState(true)
    const [volume, setVolume] = useState(35)
    const [muted, setMuted] = useState(false)

    return (
      <Card className='max-w-sm'>
        <CardContent>
          <MediaControls
            label='Kitchen speaker'
            title='Morning news'
            subtitle='Radio 4'
            artwork={<Speaker className='size-5 text-muted-foreground' />}
            playing={playing}
            onPlayPause={() => { setPlaying(!playing) }}
            onPrevious={() => {}}
            onNext={() => {}}
            position={312}
            duration={1500}
            volume={volume}
            onVolumeChange={setVolume}
            muted={muted}
            onMutedChange={setMuted}
          />
        </CardContent>
      </Card>
    )
  },
}

/** A TV: the app and the channel go in the children, as Select fields. The TV reports only the app, so there is no progress. */
export const Television: Story = {
  render: function TelevisionStory () {
    const [playing, setPlaying] = useState(false)

    return (
      <Card className='max-w-sm'>
        <CardContent>
          <MediaControls label='Living room TV' title='Netflix' subtitle='Living room TV' artwork={<Tv className='size-5 text-muted-foreground' />} playing={playing} onPlayPause={() => { setPlaying(!playing) }} volume={18} onMutedChange={() => {}}>
            <Stack gap='sm'>
              <Field label='App' orientation='horizontal'>
                <Select defaultValue='netflix'><SelectTrigger className='w-40'><SelectValue /></SelectTrigger><SelectContent><SelectItem value='netflix'>Netflix</SelectItem><SelectItem value='youtube'>YouTube</SelectItem><SelectItem value='tv'>Live TV</SelectItem></SelectContent></Select>
              </Field>
              <Field label='Channel' orientation='horizontal'>
                <Select defaultValue='1'><SelectTrigger className='w-40'><SelectValue /></SelectTrigger><SelectContent><SelectItem value='1'>1 · News</SelectItem><SelectItem value='2'>2 · Films</SelectItem><SelectItem value='3'>3 · Sport</SelectItem></SelectContent></Select>
              </Field>
            </Stack>
          </MediaControls>
        </CardContent>
      </Card>
    )
  },
}

/** A speaker that only plays and pauses, and one that does not answer. */
export const MediaStates: Story = {
  render: () => (
    <Stack gap='lg' className='max-w-sm'>
      <MediaControls label='Bedroom speaker' playing={false} onPlayPause={() => {}} />
      <MediaControls label='Garage speaker' title='Not available' playing={false} onPlayPause={() => {}} onNext={() => {}} volume={20} disabled />
    </Stack>
  ),
}
