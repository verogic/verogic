import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ReactNode, useState } from 'react'
import {
  Alert,
  type AppNavItem,
  AppShell,
  Badge,
  Banner,
  Button,
  CameraGrid,
  CameraTile,
  Card,
  CardContent,
  CardDescription,
  CardGrid,
  CardHeader,
  CardTitle,
  type ChartSeries,
  Container,
  DateRangePicker,
  DescriptionItem,
  DescriptionList,
  DeviceTile,
  EmptyState,
  EnergyFlow,
  FootageTimeline,
  Input,
  List,
  ListItem,
  LogViewer,
  PageHeader,
  Progress,
  RuleCard,
  type SchemaField,
  SchemaForm,
  SegmentedControl,
  SegmentedControlItem,
  Skeleton,
  Spinner,
  Stack,
  StatCard,
  Stepper,
  Switch,
  SwitchRow,
  Timeline,
  TimelineItem,
  TimeSeriesChart,
} from '@verogic/react'
import { BatteryCharging, Camera, Car, CircleAlert, Download, History, House, Lightbulb, Lock, MonitorSmartphone, Plug, PlugZap, Plus, Router, Search, Settings, Share2, Speaker, Sun, Thermometer, Tv, UtilityPole, Workflow } from 'lucide-react'

/**
 * The views of homgic, the home app, made only from parts of the design system. The app itself is in the
 * personal-apps repository; these stories show that each view has its parts. See `docs/homgic-coverage.md`.
 */
const meta = {
  title:      'Apps/Homgic',
  parameters: { layout: 'fullscreen', density: 'desk' },
  globals:    { product: 'homgic' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

type View = 'home' | 'solar' | 'devices' | 'automations' | 'cameras' | 'history' | 'sharing' | 'settings'

const SECTIONS: { view: View, label: string, icon: ReactNode }[] = [
  { view: 'home', label: 'Home', icon: <House /> },
  { view: 'solar', label: 'Solar and energy', icon: <Sun /> },
  { view: 'devices', label: 'Devices', icon: <MonitorSmartphone /> },
  { view: 'automations', label: 'Automations', icon: <Workflow /> },
  { view: 'cameras', label: 'Cameras', icon: <Camera /> },
  { view: 'history', label: 'History', icon: <History /> },
]

const FOOTER: { view: View, label: string, icon: ReactNode }[] = [
  { view: 'sharing', label: 'Sharing with daygic', icon: <Share2 /> },
  { view: 'settings', label: 'Settings', icon: <Settings /> },
]

/**
 * The frame of the app: the sidebar with the homgic logo, the sections and the engine's state.
 *
 * @param props - The open view, the engine badge and the page.
 * @param props.view - The view that is open.
 * @param props.engine - A badge for an engine that does not run.
 * @param props.children - The page.
 * @returns The frame.
 */
function Frame ({ view, engine, children }: { view: View, engine?: ReactNode, children: ReactNode }) {
  const item = (section: { view: View, label: string, icon: ReactNode }): AppNavItem => ({ label: section.label, href: `#${section.view}`, icon: section.icon, current: section.view === view })

  return (
    <AppShell product='homgic' brand='logo' nav={SECTIONS.map((section) => item(section))} footerNav={FOOTER.map((section) => item(section))} sidebarFooter={engine} sidebarNote='Engine 2026.10.4' className='h-[760px]'>
      <Container><Stack gap='lg'>{children}</Stack></Container>
    </AppShell>
  )
}

const HOUR = 60 * 60 * 1000
const START = new Date(2026, 5, 20).getTime()
const POWER: ChartSeries[] = [
  { name: 'Solar', hue: 'amber', area: true, points: Array.from({ length: 97 }, (_, index) => ({ time: START + index * (HOUR / 4), value: Math.max(0, Number((3.2 * Math.exp(-((index / 4 - 13) ** 2) / 14) - 0.15).toFixed(2))) })) },
  { name: 'Home', hue: 'cyan', points: Array.from({ length: 97 }, (_, index) => ({ time: START + index * (HOUR / 4), value: Number((0.4 + 0.3 * Math.abs(Math.sin(index / 12))).toFixed(2)) })) },
]

/** The first start: homgic downloads and installs the engine, and shows each step. */
export const FirstStart: Story = {
  render: () => (
    <Container size='narrow' className='py-16'>
      <Card>
        <CardHeader><CardTitle>homgic gets its engine ready</CardTitle><CardDescription>This happens once. It needs about 1.1 GB.</CardDescription></CardHeader>
        <CardContent>
          <Stack gap='lg'>
            <Stepper orientation='vertical' current={1} steps={[{ title: 'Download the engine', description: 'Done' }, { title: 'Check the files', description: '212 of 480 files', status: 'busy' }, { title: 'Install' }, { title: 'Start the engine' }]} />
            <Progress value={44} aria-label='Engine setup' />
          </Stack>
        </CardContent>
      </Card>
    </Container>
  ),
}

/** The first start when a step fails: the step says so, and an alert says what the person can do. */
export const FirstStartError: Story = {
  render: () => (
    <Container size='narrow' className='py-16'>
      <Card>
        <CardHeader><CardTitle>homgic gets its engine ready</CardTitle></CardHeader>
        <CardContent>
          <Stack gap='lg'>
            <Stepper orientation='vertical' current={0} steps={[{ title: 'Download the engine', description: 'The download stopped at 310 MB.', status: 'error' }, { title: 'Check the files' }, { title: 'Install' }, { title: 'Start the engine' }]} />
            <Alert tone='danger' title='The download did not finish'>Check the internet connection, then try again.</Alert>
            <Stack direction='row' justify='end'><Button>Try again</Button></Stack>
          </Stack>
        </CardContent>
      </Card>
    </Container>
  ),
}

/** Home: number cards that link to their page, and the device tiles with a quick control. */
export const Home: Story = {
  render: function HomeStory () {
    const [lamp, setLamp] = useState(true)

    return (
      <Frame view='home'>
        <PageHeader title='Home' description='What the home does now.' />
        <CardGrid>
          <StatCard label='Solar power' value='1.8 kW' series={[0.2, 0.6, 1.1, 1.6, 1.8]} href='#solar' />
          <StatCard label='Devices' value='14' delta='1 offline' tone='negative' href='#devices' />
          <StatCard label='Automations' value='3' delta='1 ran today' href='#automations' />
        </CardGrid>
        <CardGrid>
          <DeviceTile name='Living room lamp' state={lamp ? 'On · 60 %' : 'Off'} icon={<Lightbulb />} active={lamp} href='#devices' control={<Switch checked={lamp} onCheckedChange={setLamp} aria-label='Living room lamp' />} />
          <DeviceTile name='Car charger' state='Charging · 7.2 kW' icon={<BatteryCharging />} active href='#devices' />
          <DeviceTile name='Hall thermostat' state='21.5 °C' icon={<Thermometer />} href='#devices' />
          <DeviceTile name='Living room TV' state='Netflix' icon={<Tv />} active href='#devices' />
          <DeviceTile name='Kitchen speaker' state='Idle' icon={<Speaker />} href='#devices' />
          <DeviceTile name='Router' state='Offline' icon={<Router />} unavailable href='#devices' />
        </CardGrid>
      </Frame>
    )
  },
}

/** Solar and energy: the values now, where the energy goes, and the power over a day, a week or a month. */
export const Solar: Story = {
  render: function SolarStory () {
    const [period, setPeriod] = useState('day')

    return (
      <Frame view='solar'>
        <PageHeader title='Solar and energy' description='The inverter, the home and the car.' />
        <CardGrid>
          <StatCard label='Power now' value='3.1 kW' series={[0.2, 0.9, 1.8, 2.6, 3.1]} />
          <StatCard label='Energy today' value='14.2 kWh' delta='+2.1 kWh vs yesterday' tone='positive' />
          <StatCard label='Inverter temperature' value='41 °C' />
        </CardGrid>
        <CardGrid min='lg'>
          <Card>
            <CardHeader><CardTitle>Energy now</CardTitle></CardHeader>
            <CardContent>
              <EnergyFlow
                label='Energy now'
                nodes={[
                  { id: 'solar', label: 'Solar', value: '3.1 kW', icon: <Sun />, position: 'top', hue: 'amber' },
                  { id: 'grid', label: 'Grid', value: '0 kW', icon: <UtilityPole />, position: 'start', hue: 'violet' },
                  { id: 'home', label: 'Home', value: '1.6 kW', icon: <House />, position: 'center' },
                  { id: 'car', label: 'Car', value: '1.5 kW', icon: <Car />, position: 'bottom', hue: 'blue' },
                ]}
                flows={[{ from: 'solar', to: 'home', value: '3.1 kW' }, { from: 'grid', to: 'home', active: false }, { from: 'home', to: 'car', value: '1.5 kW' }]}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex-row items-center justify-between'>
              <CardTitle>Power</CardTitle>
              <SegmentedControl value={period} onValueChange={(value) => { if (value) setPeriod(value) }} aria-label='Period'>
                <SegmentedControlItem value='day'>Day</SegmentedControlItem>
                <SegmentedControlItem value='week'>Week</SegmentedControlItem>
                <SegmentedControlItem value='month'>Month</SegmentedControlItem>
              </SegmentedControl>
            </CardHeader>
            <CardContent><TimeSeriesChart label={`Power, ${period}`} series={POWER} from={START} to={START + 24 * HOUR} unit='kW' /></CardContent>
          </Card>
        </CardGrid>
      </Frame>
    )
  },
}

const INTEGRATIONS = ['Solar inverter (Modbus)', 'Car charger', 'Smart plug', 'Television', 'Speaker', 'Router']

const CONNECTION: SchemaField[] = [
  { name: 'host', label: 'Address', kind: 'text', required: true, placeholder: '192.168.1.20' },
  { name: 'port', label: 'Port', kind: 'number', required: true, defaultValue: 502 },
  { name: 'unit', label: 'Unit', kind: 'number', defaultValue: 1 },
]

/** Devices: a search, the devices as tiles, and the entities of one device as a list with a switch each. */
export const Devices: Story = {
  render: () => (
    <Frame view='devices'>
      <PageHeader title='Devices' description='Everything that homgic connects.' actions={<Button><Plus />Add a device</Button>} />
      <Input placeholder='Search devices' aria-label='Search devices' startIcon={<Search />} className='max-w-sm' />
      <CardGrid>
        <DeviceTile name='Desk plug' state='On · 42 W' icon={<Plug />} active onSelect={() => {}} control={<Switch defaultChecked aria-label='Desk plug' />} />
        <DeviceTile name='Solar inverter' state='3.1 kW' icon={<Sun />} active onSelect={() => {}} />
        <DeviceTile name='Router' state='Offline' icon={<Router />} unavailable onSelect={() => {}} />
      </CardGrid>
      <Card>
        <CardHeader><CardTitle>Desk plug</CardTitle><CardDescription>3 entities</CardDescription></CardHeader>
        <CardContent>
          <List dividers>
            <ListItem title='Socket' description='Switch' end={<Switch defaultChecked aria-label='Socket' />} />
            <ListItem title='Power' description='Sensor' end='42 W' />
            <ListItem title='Energy today' description='Sensor' end='0.31 kWh' />
          </List>
        </CardContent>
      </Card>
    </Frame>
  ),
}

/** Add a device: pick the kind with a search, then a form that the engine describes, with the steps above it. */
export const AddDevice: Story = {
  render: function AddDeviceStory () {
    const [step, setStep] = useState(0)
    const [query, setQuery] = useState('')
    const found = INTEGRATIONS.filter((name) => name.toLowerCase().includes(query.toLowerCase()))

    return (
      <Frame view='devices'>
        <PageHeader title='Add a device' />
        <Stepper steps={[{ title: 'Kind of device' }, { title: 'Connection' }, { title: 'Done' }]} current={step} onStepSelect={setStep} />
        {step === 0 && (
          <>
            <Input value={query} onChange={(event) => { setQuery(event.target.value) }} placeholder='Search the kinds of device' aria-label='Search the kinds of device' startIcon={<Search />} className='max-w-sm' />
            {found.length === 0
              ? <EmptyState icon={<Search />} title='No kind of device has this name' description='Try another word, such as the maker of the device.' />
              : <CardGrid>{found.map((name) => <DeviceTile key={name} name={name} icon={<PlugZap />} onSelect={() => { setStep(1) }} />)}</CardGrid>}
          </>
        )}
        {step === 1 && <SchemaForm fields={CONNECTION} onSubmit={() => { setStep(2) }} onBack={() => { setStep(0) }} submitLabel='Connect' className='max-w-md' />}
        {step === 2 && <Alert tone='success' title='The device is connected'>It shows on the Devices page.</Alert>}
      </Frame>
    )
  },
}

/** Add a device when the device does not answer: the form keeps the values and shows the error of the step. */
export const AddDeviceError: Story = {
  render: () => (
    <Frame view='devices'>
      <PageHeader title='Add a device' />
      <Stepper steps={[{ title: 'Kind of device' }, { title: 'Connection', status: 'error' }, { title: 'Done' }]} current={1} />
      <SchemaForm fields={CONNECTION} values={{ host: '192.168.1.20' }} errors={{ port: 'The port is closed.' }} error='The device did not answer.' onSubmit={() => {}} onBack={() => {}} submitLabel='Connect' className='max-w-md' />
    </Frame>
  ),
}

/** Automations: each rule in words, with its switch and why it ran. */
export const Automations: Story = {
  render: function AutomationsStory () {
    const [car, setCar] = useState(true)

    return (
      <Frame view='automations'>
        <PageHeader title='Automations' description='Rules that homgic runs by itself.' actions={<Button><Plus />New rule</Button>} />
        <CardGrid min='lg'>
          <RuleCard
            name='Charge the car with solar'
            enabled={car}
            onEnabledChange={setCar}
            clauses={[{ kind: 'trigger', icon: <Sun />, text: 'solar power is above 1.5 kW for 5 minutes' }, { kind: 'condition', icon: <Car />, text: 'the car is plugged in' }, { kind: 'action', icon: <Car />, text: 'start to charge the car' }]}
            lastRun={{ time: 'today 11:42', reason: 'Solar power was 1.8 kW and the car was plugged in.' }}
          />
          <RuleCard name='Hall light at sunset' enabled onEnabledChange={() => {}} clauses={[{ kind: 'trigger', text: 'the sun sets' }, { kind: 'action', icon: <Lightbulb />, text: 'turn the hall light on at 40 %' }]} lastRun={null} />
        </CardGrid>
      </Frame>
    )
  },
}

const hour = (value: number, minute = 0): Date => new Date(2026, 11, 26, value, minute)
const PICTURE = `data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 90'><rect width='160' height='90' fill='#51708f'/><rect y='58' width='160' height='32' fill='#3b4a3a'/></svg>")}`

/** Cameras: the live grid, the footage of the open camera with its timeline, and the clips. */
export const Cameras: Story = {
  render: function CamerasStory () {
    const [open, setOpen] = useState('Front door')
    const [position, setPosition] = useState(() => hour(14, 10))

    return (
      <Frame view='cameras'>
        <PageHeader title='Cameras' description='Footage stays for 48 hours.' />
        <CameraGrid>
          {['Front door', 'Garden', 'Garage'].map((name) => (
            <CameraTile key={name} name={name} state={name === 'Garage' ? 'offline' : 'recording'} message='No signal since 13:40' selected={open === name} onSelect={() => { setOpen(name) }}>
              <img src={PICTURE} alt='' />
            </CameraTile>
          ))}
        </CameraGrid>
        <Card>
          <CardHeader><CardTitle>{open}, today</CardTitle></CardHeader>
          <CardContent>
            <Stack>
              <FootageTimeline
                from={hour(8)}
                to={hour(20)}
                position={position}
                onPositionChange={setPosition}
                step={30}
                spans={[{ start: hour(8), end: hour(14) }, { start: hour(14), end: hour(14, 30), protected: true }, { start: hour(14, 30), end: hour(19, 10) }]}
                events={[{ time: hour(9, 12), label: 'Motion' }, { time: hour(14, 10), label: 'Doorbell', tone: 'alert' }]}
              />
              <Stack direction='row' gap='sm'><Button variant='outline'><Lock />Protect this clip</Button><Button variant='outline'><Download />Export</Button></Stack>
              <List dividers>
                <ListItem title='Doorbell' description='Today 14:10 · 30 s · protected' start={<Lock />} end={<Button variant='ghost' size='icon-sm' aria-label='Export Doorbell'><Download /></Button>} />
                <ListItem title='Motion' description='Today 09:12 · 48 s' end={<Button variant='ghost' size='icon-sm' aria-label='Export Motion'><Download /></Button>} />
              </List>
            </Stack>
          </CardContent>
        </Card>
      </Frame>
    )
  },
}

/** History: a date range, a chart of the range and the list of what happened. */
export const HistoryView: Story = {
  name:   'History',
  render: () => (
    <Frame view='history'>
      <PageHeader title='History' actions={<DateRangePicker />} />
      <Card><CardContent><TimeSeriesChart label='Power in the range' series={POWER} unit='kW' /></CardContent></Card>
      <Timeline>
        <TimelineItem title='The car started to charge' time='11:42' description='Rule: Charge the car with solar' icon={<Car />} tone='brand' />
        <TimelineItem title='Water use was three times higher than normal' time='09:05' icon={<CircleAlert />} tone='warning' />
        <TimelineItem title='The hall light turned on' time='07:12' icon={<Lightbulb />} />
      </Timeline>
    </Frame>
  ),
}

/** Sharing with daygic: each kind of data has its own switch and says what it shows. */
export const Sharing: Story = {
  render: () => (
    <Frame view='sharing'>
      <PageHeader title='Sharing with daygic' description='You choose what daygic gets. daygic gets a summary of the day, not each value.' />
      <Card>
        <CardContent>
          <List dividers>
            <li><SwitchRow label='Energy' description='How much the home made and used each day.' defaultChecked /></li>
            <li><SwitchRow label='Temperature and water' description='The range of the day, and unusual use.' defaultChecked /></li>
            <li><SwitchRow label='TV use' description='Which app was on, and for how long. It shows what other people in the home do, so it is off until you turn it on.' /></li>
            <li><SwitchRow label='Presence' description='When someone is at home. daygic never guesses who.' /></li>
          </List>
        </CardContent>
      </Card>
    </Frame>
  ),
}

/** Settings: the engine's state, how the data is protected, and the engine's log. */
export const SettingsView: Story = {
  name:   'Settings',
  render: () => (
    <Frame view='settings'>
      <PageHeader title='Settings' />
      <Card>
        <CardHeader><CardTitle>Engine</CardTitle><CardDescription>The engine connects the devices. You never see its own interface.</CardDescription></CardHeader>
        <CardContent>
          <Stack align='start'>
            <DescriptionList><DescriptionItem term='State'><Badge variant='success' dot>Running</Badge></DescriptionItem><DescriptionItem term='Version'>2026.10.4</DescriptionItem></DescriptionList>
            <Button variant='outline'>Restart the engine</Button>
          </Stack>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Protection</CardTitle><CardDescription>History, settings and device passwords are sealed on this computer.</CardDescription></CardHeader>
        <CardContent><Alert tone='warning' title='Sealed files protect a stolen disk and a copied folder'>They do not protect against a bad integration while the engine runs.</Alert></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Engine log</CardTitle></CardHeader>
        <CardContent>
          <LogViewer
            label='Engine log'
            lines={['2026-12-26 10:00:01 INFO [engine.core] Starting the engine', '2026-12-26 10:00:04 WARNING [engine.setup] The inverter took 1.5 s to answer', '2026-12-26 10:00:09 ERROR [engine.camera] The camera at 192.168.1.44 did not answer', '2026-12-26 10:00:10 INFO [engine.core] The engine runs']}
          />
        </CardContent>
      </Card>
    </Frame>
  ),
}

/** A page while its data loads: skeletons in the same grid as the cards. */
export const Loading: Story = {
  render: () => (
    <Frame view='home' engine={<Badge variant='outline'><Spinner className='size-3' />Engine starting</Badge>}>
      <PageHeader title='Home' description='What the home does now.' />
      <CardGrid>{[1, 2, 3].map((card) => <Skeleton key={card} className='h-24 rounded-xl' />)}</CardGrid>
      <CardGrid>{[1, 2, 3, 4, 5, 6].map((tile) => <Skeleton key={tile} className='h-14 rounded-xl' />)}</CardGrid>
    </Frame>
  ),
}

/** A page with nothing yet: one sentence and one action. */
export const Empty: Story = {
  render: () => (
    <Frame view='devices'>
      <PageHeader title='Devices' description='Everything that homgic connects.' />
      <EmptyState icon={<PlugZap />} title='No device yet' description='Add the first device, such as the solar inverter.' action={<Button><Plus />Add a device</Button>} />
    </Frame>
  ),
}

/** The engine stopped: a badge in the sidebar, a banner on the page, and tiles that say they are offline. */
export const Offline: Story = {
  render: () => (
    <Frame view='home' engine={<Badge variant='warning' dot>Engine stopped</Badge>}>
      <Banner tone='warning' action={<Button variant='outline'>Start the engine</Button>}>The engine does not run. The values below are the last ones that homgic got.</Banner>
      <PageHeader title='Home' description='What the home does now.' />
      <CardGrid>
        <DeviceTile name='Living room lamp' state='Offline' icon={<Lightbulb />} unavailable />
        <DeviceTile name='Car charger' state='Offline' icon={<BatteryCharging />} unavailable />
      </CardGrid>
    </Frame>
  ),
}

/** The engine failed to start: what happened and what the person can do. */
export const EngineError: Story = {
  render: () => (
    <Frame view='home' engine={<Badge variant='danger' dot>Engine failed</Badge>}>
      <EmptyState icon={<CircleAlert />} title='The engine did not start' description='A sealed file was changed, so the engine refused to start. homgic did not replace the file.' action={<Button>Try again</Button>} />
    </Frame>
  ),
}
