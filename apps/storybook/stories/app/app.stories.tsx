import type { Meta, StoryObj } from '@storybook/react-vite'
import { Bell, Calendar, CircleHelp, CreditCard, Download, FileText, LayoutGrid, Link2, List, Play, Shield, Users } from 'lucide-react'
import { useState } from 'react'
import { type RunStatus, StatusBadge } from '@verogic/react'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Button, DropdownMenuItem, Field, Input, Pagination, Progress, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Tabs, TabsList, TabsTrigger, Label, ToggleGroup, ToggleGroupItem } from '@verogic/react'
import { AppShell, AppShellBody, AppShellHeader, Badge, CardGrid, SplitView, type AppNavItem } from '@verogic/react'
import { FilterBar, FilterChip } from '@verogic/react'
import { FormSection } from '@verogic/react'
import { PageHeader } from '@verogic/react'
import { type RecordsColumn, type RecordsSort, RecordsTable } from '@verogic/react'
import { StatCard } from '@verogic/react'

const meta = {
  title:      'App/Patterns',
  parameters: { density: 'app' },
  globals:    { product: 'pargic' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

interface Run { id: string, recipe: string, status: RunStatus, records: string, duration: string, started: string }

const RUNS: Run[] = [
  { id: '2026-11-27-1', recipe: 'Supplier invoices', status: 'completed', records: '412', duration: '1m 38s', started: 'Today 07:00' },
  { id: '2026-11-27-2', recipe: 'Price list, EU', status: 'running', records: '96', duration: '0m 41s', started: 'Today 08:30' },
  { id: '2026-11-26-4', recipe: 'Tender notices', status: 'failed', records: '0', duration: '0m 12s', started: 'Yesterday 18:00' },
  { id: '2026-11-26-3', recipe: 'Supplier invoices', status: 'completed', records: '388', duration: '1m 44s', started: 'Yesterday 07:00' },
  { id: '2026-11-26-2', recipe: 'Contract PDFs', status: 'no-records', records: '0', duration: '2m 05s', started: 'Yesterday 06:00' },
  { id: '2026-11-28-1', recipe: 'Supplier invoices', status: 'queued', records: '—', duration: '—', started: 'Tomorrow 07:00' },
]

const COLUMNS: RecordsColumn<Run>[] = [
  { key: 'id', header: 'Run', cell: (run) => <span className='font-mono text-xs'>{run.id}</span> },
  { key: 'recipe', header: 'Recipe', cell: (run) => <span className='font-medium'>{run.recipe}</span> },
  { key: 'status', header: 'Status', cell: (run) => <StatusBadge status={run.status} /> },
  { key: 'records', header: 'Records', cell: (run) => run.records, align: 'end' },
  { key: 'duration', header: 'Duration', cell: (run) => <span className='text-muted-foreground'>{run.duration}</span>, align: 'end' },
  { key: 'started', header: 'Started', cell: (run) => <span className='whitespace-nowrap text-muted-foreground'>{run.started}</span> },
]

const NAV: AppNavItem[] = [
  { label: 'Overview', href: '#overview', icon: <LayoutGrid /> },
  { label: 'Recipes', href: '#recipes', icon: <FileText />, count: 12 },
  { label: 'Runs', href: '#runs', icon: <Play />, current: true },
  { label: 'Records', href: '#records', icon: <List /> },
  { label: 'Schedules', href: '#schedules', icon: <Calendar />, count: 4 },
  { label: 'Connections', href: '#connections', icon: <Link2 /> },
]

const SETTINGS_NAV = { title: 'Workspace', items: [{ label: 'Members', href: '#members', icon: <Users /> }, { label: 'Access', href: '#access', icon: <Shield /> }, { label: 'Billing', href: '#billing', icon: <CreditCard /> }] }

const STATS = (
  <div className='grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3'>
    <StatCard label='Runs, 7 days' value='214' delta='+12 vs last week' tone='positive' series={[3, 4, 3.5, 5, 6, 5.5, 7]} />
    <StatCard label='Records delivered' value='48,920' delta='+8.2%' tone='positive' series={[2, 3.5, 3, 5, 4.5, 7, 8]} />
    <StatCard label='Failed runs' value='3' delta='2 need attention' tone='negative' series={[1, 0.5, 2, 1, 3, 1, 1.5]} />
    <StatCard label='Median duration' value='1m 42s' delta='−9s' tone='positive' series={[6, 5, 5.5, 4.5, 5, 4, 4.2]} />
  </div>
)

/**
 * The runs table with search, filters and selection, as a component for the stories.
 *
 * @returns The table card.
 */
function RunsTable () {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Set<string>>(() => new Set(['2026-11-27-1', '2026-11-26-4']))
  const [page, setPage] = useState(1)
  const rows = RUNS.filter((run) => run.recipe.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className='overflow-hidden rounded-xl border bg-card shadow-xs'>
      <FilterBar
        query={query}
        onQueryChange={setQuery}
        searchLabel='Search runs'
        filters={<><FilterChip label='Status' count={2} /><FilterChip label='Last 7 days' icon={<Calendar />} /></>}
        views={(
          <ToggleGroup type='single' defaultValue='all' aria-label='Run kind'>
            <ToggleGroupItem value='all'>All</ToggleGroupItem>
            <ToggleGroupItem value='scheduled'>Scheduled</ToggleGroupItem>
            <ToggleGroupItem value='manual'>Manual</ToggleGroupItem>
          </ToggleGroup>
        )}
      />
      <RecordsTable
        label='Runs'
        rows={rows}
        columns={COLUMNS}
        getRowId={(run) => run.id}
        selected={selected}
        onSelectedChange={setSelected}
        rowActions={() => <><DropdownMenuItem>Open run</DropdownMenuItem><DropdownMenuItem>Run again</DropdownMenuItem><DropdownMenuItem variant='destructive'>Delete run</DropdownMenuItem></>}
      />
      <div className='flex flex-wrap items-center gap-2 px-3 py-2.5'>
        <span className='text-[13px] text-muted-foreground'>{selected.size} selected · 128 runs</span>
        <Pagination className='ms-auto' page={page} pageCount={16} onPageChange={setPage} />
      </div>
    </div>
  )
}

/** Stat cards with brand sparklines. */
export const Stats: Story = { render: () => STATS }

/** Stat cards that are links: each one opens the page of its number. They sit in a CardGrid. */
export const LinkedStats: Story = {
  render: () => (
    <CardGrid>
      <StatCard label='Solar power' value='1.8 kW' series={[0.2, 0.6, 1.1, 1.6, 1.8]} href='#solar' />
      <StatCard label='Devices' value='14' delta='1 offline' tone='negative' href='#devices' />
      <StatCard label='Engine' value='Running' href='#settings' />
    </CardGrid>
  ),
}

/** The page header, with actions and section tabs. */
export const Header: Story = {
  render: () => (
    <PageHeader
      title='Runs'
      description='Every run of every recipe in this project.'
      actions={<><Button variant='outline'><Download />Export</Button><Button><Play />Run now</Button></>}
      tabs={<Tabs defaultValue='all'><TabsList variant='underline'><TabsTrigger value='all'>All runs</TabsTrigger><TabsTrigger value='failed'>Failed</TabsTrigger></TabsList></Tabs>}
    />
  ),
}

/** The records table with its filter bar and pagination. */
export const Records: Story = { render: () => <RunsTable /> }

/** A settings section. */
export const Settings: Story = {
  render: () => (
    <FormSection title='Notifications' description='Who hears about failed runs, and how.' actions={<><Button variant='outline'>Cancel</Button><Button>Save</Button></>}>
      <Field label='Alert email' hint='One address per line.'><Input defaultValue='ops@acme.example' /></Field>
      <Field label='Channel'>
        <Select defaultValue='email'>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value='email'>Email</SelectItem><SelectItem value='teams'>Microsoft Teams</SelectItem><SelectItem value='slack'>Slack</SelectItem></SelectContent>
        </Select>
      </Field>
      <Label className='justify-between'>Notify on failure<Switch defaultChecked /></Label>
    </FormSection>
  ),
}

/** A single-product app such as daygic: no product switcher; the symbol collapses the sidebar, and collapsed shows only the symbol. `footerNav` keeps Settings and Account at the bottom. The version slides away under the collapse button. */
export const SingleProductApp: Story = {
  // The shell fills its window, so on the Docs page it gets its own frame.
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 640 } } },
  render:     () => (
    <AppShell product='daygic' brand='logo' nav={NAV} footerNav={SETTINGS_NAV.items} user={{ name: 'Ed R.', initials: 'ER' }} sidebarNote='version 0.6.4'>
      <PageHeader title='Today' description='Click the daygic symbol to collapse the sidebar.' />
    </AppShell>
  ),
}

/**
 * A desktop app such as daygic: the page header stays at the top and only the body scrolls, and the status bar
 * stays at the bottom. With no breadcrumb and no top actions, the top bar shows only on small screens.
 *
 * ```tsx
 * <AppShell product='daygic' brand='logo' nav={nav} statusBar={<CaptureStatus />}>
 *   <AppShellHeader><PageHeader title='Today' actions={…} /></AppShellHeader>
 *   <AppShellBody>…the page…</AppShellBody>
 * </AppShell>
 * ```
 */
export const PinnedHeaderAndStatusBar: Story = {
  // The shell fills its window, so on the Docs page it gets its own frame.
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 640 } } },
  render:     () => (
    <AppShell
      product='daygic'
      brand='logo'
      nav={NAV}
      sidebarNote='daygic 0.6.4'
      statusBar={(
        <>
          <Badge variant='success'>Listening</Badge>
          <span>Phone</span>
          <span>No battery</span>
          <span className='ms-auto'>Synced just now</span>
        </>
      )}
    >
      <AppShellHeader>
        <PageHeader title='Today' description='Thursday 3 December' actions={<><Button variant='outline'>Mark a moment</Button><Button>Pause listening</Button></>} />
      </AppShellHeader>
      <AppShellBody>
        {Array.from({ length: 30 }, (_, index) => (
          <p key={index} className='m-0 text-muted-foreground'>Line {index + 1} of the page. Scroll: the header and the status bar stay in place.</p>
        ))}
      </AppShellBody>
    </AppShell>
  ),
}

/** Bands in strong and dark colours, so the glass shows the worst content under the bar. */
const GLASS_BANDS = ['bg-violet-500 text-on-violet-500', 'bg-black text-white', 'bg-amber-300 text-on-amber-300', 'bg-teal-600 text-on-teal-600', 'bg-white text-black border', 'bg-pink-500 text-on-pink-500']

/**
 * A shell whose glass top bar floats over the page.
 *
 * @returns The shell.
 */
function GlassShell () {
  return (
    <AppShell
      product='daygic'
      brand='logo'
      nav={NAV}
      translucentTopBar
      breadcrumb={(
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href='#'>Timeline</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>This week</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      )}
      topActions={<><Button variant='ghost' size='icon' aria-label='Notifications'><Bell /></Button><Button variant='ghost' size='icon' aria-label='Help'><CircleHelp /></Button></>}
    >
      <PageHeader title='This week' description='Scroll: the page passes under the top bar, blurred.' />
      {Array.from({ length: 12 }, (_, index) => (
        <div key={index} className={`flex h-24 items-end rounded-xl p-4 font-semibold ${GLASS_BANDS[index % GLASS_BANDS.length]}`}>Block {index + 1}</div>
      ))}
    </AppShell>
  )
}

/**
 * `translucentTopBar` turns the top bar into glass that floats over the page. The shell pads the top of the page by
 * the bar's height, so the first line starts under the bar and the rest scrolls under it. The page needs no padding of
 * its own.
 *
 * ```tsx
 * <AppShell product='daygic' brand='logo' nav={nav} breadcrumb={…} topActions={…} translucentTopBar>…</AppShell>
 * ```
 */
export const TranslucentTopBar: Story = {
  // The shell fills its window, so on the Docs page it gets its own frame.
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 640 } } },
  render:     () => <GlassShell />,
}

/** The glass top bar in the dark scheme. */
export const TranslucentTopBarDark: Story = {
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 640 } } },
  globals:    { theme: 'dark' },
  render:     () => <GlassShell />,
}

/**
 * The SplitView pattern: a list and a detail side by side under a pinned page header. Put the view as the only child
 * of an AppShellBody. Each pane scrolls on its own, and the header with its action stays in place. Drag the handle,
 * or focus it and press the arrow keys: the list keeps 280 px at least, the detail 360 px. `onListSizeChange` gives
 * the new width, so the app can keep it and pass it back as `listDefaultSize`.
 *
 * ```tsx
 * <AppShellHeader><PageHeader title='Situations' actions={<Button>Check now</Button>} /></AppShellHeader>
 * <AppShellBody>
 *   <SplitView listLabel='Situations' detailLabel='Situation' list={…} detail={…}
 *     listDefaultSize={saved ?? 352} onListSizeChange={save} />
 * </AppShellBody>
 * ```
 */
export const MasterDetail: Story = {
  // The shell fills its window, so on the Docs page it gets its own frame.
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 640 } } },
  render:     function Render () {
    const [chosen, setChosen] = useState(1)
    const [width, setWidth] = useState<number | null>(null)

    return (
      <AppShell product='daygic' brand='logo' nav={NAV} sidebarNote={width === null ? 'Drag the handle' : `List width ${width} px`}>
        <AppShellHeader>
          <PageHeader title='Situations' description='Open matters, and what each one waits for' actions={<Button variant='outline'>Check now</Button>} />
        </AppShellHeader>
        <AppShellBody>
          <SplitView
            listLabel='Situations'
            detailLabel='Situation'
            onListSizeChange={setWidth}
            list={Array.from({ length: 40 }, (_, index) => (
              <Button key={index} variant={chosen === index + 1 ? 'secondary' : 'ghost'} className='justify-start' onClick={() => setChosen(index + 1)}>
                Situation {index + 1}
              </Button>
            ))}
            detail={(
              <>
                <h2 className='m-0 text-lg font-semibold'>Situation {chosen}</h2>
                {Array.from({ length: 60 }, (_, index) => (
                  <p key={index} className='m-0 text-muted-foreground'>Fact {index + 1}. The detail scrolls apart from the list, and the header stays in place.</p>
                ))}
              </>
            )}
          />
        </AppShellBody>
      </AppShell>
    )
  },
}

/**
 * A flush SplitView: each pane gives its whole height to its content, with no padding and no scroll of its own. The
 * list keeps its filter at the top and its action at the foot, and only the rows between them scroll.
 *
 * ```tsx
 * <SplitView flush listLabel='Voices' detailLabel='Voice' list={<MixerWithFooter />} detail={<Inspector … />} />
 * ```
 */
export const MasterDetailFlush: Story = {
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 640 } } },
  render:     () => (
    <AppShell product='daygic' brand='logo' nav={NAV}>
      <AppShellBody>
        <SplitView
          flush
          listLabel='Voices'
          detailLabel='Voice'
          list={(
            <>
              <div className='border-b p-3 text-sm font-medium'>All voices</div>
              <div className='min-h-0 flex-1 overflow-y-auto p-3'>
                {Array.from({ length: 40 }, (_, index) => <p key={index} className='m-0 py-1 text-sm'>Voice {index + 1}</p>)}
              </div>
              <div className='border-t p-3'><Button variant='outline' className='w-full'>Surprise me</Button></div>
            </>
          )}
          detail={(
            <>
              <div className='min-h-0 flex-1 overflow-y-auto p-3 text-sm text-muted-foreground'>The settings scroll here.</div>
              <div className='m-3 rounded-md bg-muted p-3 text-sm'>The footer stays at the bottom.</div>
            </>
          )}
        />
      </AppShellBody>
    </AppShell>
  ),
}

/** The whole portal page: shell, header, stats and the runs table. Press ⌘K or Ctrl K for the palette. */
export const Portal: Story = {
  // The shell fills its window, so on the Docs page it gets its own frame.
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 640 } } },
  render:     () => (
    <AppShell
      product='pargic'
      workspace='Acme Finance workspace'
      nav={NAV}
      secondaryNav={SETTINGS_NAV}
      user={{ name: 'Ed R.', role: 'Owner', initials: 'ER' }}
      sidebarFooter={(
        <div className='flex flex-col gap-2 rounded-xl border bg-card p-3'>
          <span className='text-[13px] font-semibold'>Runs this month</span>
          <Progress value={62} aria-label='Runs this month' />
          <span className='text-xs text-muted-foreground tabular-nums'>1,860 of 3,000 included</span>
        </div>
      )}
      breadcrumb={(
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href='#'>Supplier invoices</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>Runs</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      )}
      topActions={<><Button variant='ghost' size='icon' aria-label='Notifications'><Bell /></Button><Button variant='ghost' size='icon' aria-label='Help'><CircleHelp /></Button></>}
      commands={[
        { label: 'Supplier invoices', group: 'Recipes', onSelect: () => {} },
        { label: 'Price list, EU', group: 'Recipes', onSelect: () => {} },
        { label: 'New recipe', group: 'Actions', onSelect: () => {} },
        { label: 'Run now', group: 'Actions', onSelect: () => {} },
      ]}
    >
      <PageHeader title='Runs' description='Every run of every recipe in this project.' actions={<><Button variant='outline'><Download />Export</Button><Button><Play />Run now</Button></>} />
      {STATS}
      <RunsTable />
    </AppShell>
  ),
}

interface Job { id: string, name: string, records: number }

const JOBS: Job[] = Array.from({ length: 2000 }, (_, index) => ({ id: `job-${String(index + 1)}`, name: `Import ${String((index * 7919) % 2000)}`, records: (index * 104_729) % 5000 }))

const JOB_COLUMNS: RecordsColumn<Job>[] = [
  { key: 'id', header: 'Job', cell: (job) => job.id, sortable: true },
  { key: 'name', header: 'Name', cell: (job) => job.name, sortable: true },
  { key: 'records', header: 'Records', cell: (job) => job.records, align: 'end', sortable: true },
]

/** Sortable headings, a heading row that stays on top, and 2,000 virtual rows. The story sorts the rows. */
export const SortedVirtualTable: Story = {
  render: function Render () {
    const [sort, setSort] = useState<RecordsSort>({ key: 'records', direction: 'desc' })
    const sorted = [...JOBS].sort((a, b) => {
      const key = sort.key as keyof Job
      const order = a[key] < b[key] ? -1 : (a[key] > b[key] ? 1 : 0)

      return sort.direction === 'asc' ? order : -order
    })

    return <RecordsTable label='Jobs' rows={sorted} columns={JOB_COLUMNS} getRowId={(job) => job.id} sort={sort} onSortChange={setSort} maxHeight={420} virtual />
  },
}
