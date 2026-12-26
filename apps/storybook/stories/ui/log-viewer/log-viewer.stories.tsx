import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'
import { Button, LogViewer } from '@verogic/react'
import { RefreshCw } from 'lucide-react'

const meta = {
  title:     'Primitives/Log viewer',
  component: LogViewer,
} satisfies Meta<typeof LogViewer>

export default meta
type Story = StoryObj<typeof meta>

const LINES = [
  '2026-12-26 10:00:01.120 INFO (MainThread) [engine.core] Starting the engine',
  '2026-12-26 10:00:02.004 DEBUG (MainThread) [engine.loader] Loaded 21 sealed files',
  '2026-12-26 10:00:03.310 INFO (MainThread) [engine.setup] Setting up the solar inverter',
  '2026-12-26 10:00:04.870 WARNING (MainThread) [engine.setup] The inverter took 1.5 s to answer',
  '2026-12-26 10:00:09.412 ERROR (MainThread) [engine.camera] The camera at 192.168.1.44 did not answer',
  'Traceback (most recent call last):',
  '  File "camera.py", line 88, in connect',
  'TimeoutError: timed out',
  '2026-12-26 10:00:10.001 INFO (MainThread) [engine.core] The engine runs',
]

/** A log with a line of each level. Errors are red, warnings amber and debug lines muted. */
export const Levels: Story = { args: { lines: LINES, label: 'Engine log' } }

/** With a Refresh button beside the copy button. */
export const WithActions: Story = {
  args: { lines: LINES, label: 'Engine log', actions: <Button variant='ghost' size='icon-sm' aria-label='Refresh'><RefreshCw /></Button> },
}

/** Long lines scroll sideways with `wrap` off. */
export const NoWrap: Story = { args: { lines: LINES, wrap: false, className: 'h-40 max-w-md' } }

/** No lines yet. The copy button is off. */
export const Empty: Story = { args: { lines: [], empty: 'The engine wrote nothing yet.' } }

/** A new line each second. The log follows the newest line until you scroll up, and again when you scroll back to the end. */
export const Following: Story = {
  args:   { lines: [] },
  render: function FollowingStory () {
    const [lines, setLines] = useState<string[]>(LINES)
    useEffect(() => {
      const timer = setInterval(() => { setLines((before) => [...before, `2026-12-26 10:01:${String(before.length % 60).padStart(2, '0')}.000 INFO (MainThread) [engine.core] Tick ${String(before.length)}`]) }, 1000)

      return () => { clearInterval(timer) }
    }, [])

    return <LogViewer lines={lines} className='h-48' />
  },
}
