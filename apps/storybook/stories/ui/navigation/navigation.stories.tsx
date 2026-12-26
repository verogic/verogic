import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '@verogic/react'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@verogic/react'
import { MenuIcon } from '@verogic/react'
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger } from '@verogic/react'
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from '@verogic/react'
import { Pagination } from '@verogic/react'
import { Stepper } from '@verogic/react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@verogic/react'
import { FileText, Inbox, Settings } from 'lucide-react'

const meta = {
  title: 'Primitives/Navigation',
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Pill tabs switch views inside a panel. Underline tabs switch pages in a header. */
export const TabVariants: Story = {
  render: () => (
    <div className='flex flex-col gap-8'>
      <Tabs defaultValue='build'>
        <TabsList>
          {['Build', 'Data', 'Runs', 'Settings'].map((tab) => <TabsTrigger key={tab} value={tab.toLowerCase()}>{tab}</TabsTrigger>)}
        </TabsList>
        <TabsContent value='build' className='text-muted-foreground'>The recipe steps.</TabsContent>
      </Tabs>
      <Tabs defaultValue='overview'>
        <TabsList variant='underline'>
          {['Overview', 'Records', 'Schedules', 'Access'].map((tab) => <TabsTrigger key={tab} value={tab.toLowerCase()}>{tab}</TabsTrigger>)}
        </TabsList>
      </Tabs>
    </div>
  ),
}

/**
 * Outline tabs open documents or records: the active tab is a card with a brand cap that joins the panel. The card
 * rises at the new tab, and the new content grows into focus as the old content blurs out. Close a tab with its cross or the Delete key.
 */
export const OutlineTabs: Story = {
  render: function OutlineTabsStory () {
    const [tabs, setTabs] = useState(['brief.md', 'invoice-0412.pdf', 'run-1127.log', 'notes.txt'])
    const [active, setActive] = useState('brief.md')
    const close = (tab: string) => {
      const rest = tabs.filter((item) => item !== tab)
      if (tab === active) setActive(rest[Math.max(0, tabs.indexOf(tab) - 1)] ?? '')
      setTabs(rest)
    }

    return (
      <Tabs value={active} onValueChange={setActive}>
        <TabsList variant='outline'>
          {tabs.map((tab) => <TabsTrigger key={tab} value={tab} onClose={() => { close(tab) }} closeLabel={`Close ${tab}`}><FileText />{tab}</TabsTrigger>)}
        </TabsList>
        {tabs.map((tab, index) => (
          <TabsContent key={tab} value={tab} className='rounded-md border p-6 text-muted-foreground' bodyClassName='flex flex-col gap-2'>
            {Array.from({ length: index + 1 }, (_, line) => <p key={line} className='m-0'>Line {line + 1} of {tab}.</p>)}
          </TabsContent>
        ))}
      </Tabs>
    )
  },
}

/** The same outline tabs with `flap`: the card folds up from the line, with perspective. */
export const OutlineTabsFlap: Story = {
  render: () => (
    <Tabs defaultValue='brief.md'>
      <TabsList variant='outline' flap>
        {['brief.md', 'invoice-0412.pdf', 'run-1127.log', 'notes.txt'].map((tab) => <TabsTrigger key={tab} value={tab}><FileText />{tab}</TabsTrigger>)}
      </TabsList>
      {['brief.md', 'invoice-0412.pdf', 'run-1127.log', 'notes.txt'].map((tab, index) => (
        <TabsContent key={tab} value={tab} className='rounded-md border p-6 text-muted-foreground' bodyClassName='flex flex-col gap-2'>
          {Array.from({ length: index + 1 }, (_, line) => <p key={line} className='m-0'>Line {line + 1} of {tab}.</p>)}
        </TabsContent>
      ))}
    </Tabs>
  ),
}

/** A vertical list beside its panels, with counts. The panel slides up or down with the indicator. */
export const VerticalTabs: Story = {
  render: () => (
    <div className='flex flex-col gap-10'>
      {(['pill', 'underline', 'outline'] as const).map((variant) => (
        <Tabs key={variant} defaultValue='inbox' orientation='vertical'>
          <TabsList variant={variant}>
            <TabsTrigger value='inbox' count={12}><Inbox />Inbox</TabsTrigger>
            <TabsTrigger value='drafts' count={3}><FileText />Drafts</TabsTrigger>
            <TabsTrigger value='settings'><Settings />Settings</TabsTrigger>
          </TabsList>
          {['inbox', 'drafts', 'settings'].map((tab) => <TabsContent key={tab} value={tab} className={variant === 'outline' ? 'rounded-md border p-4 text-muted-foreground' : 'text-muted-foreground'}>The {tab} of the {variant} variant.</TabsContent>)}
        </Tabs>
      ))}
    </div>
  ),
}

/** `fitted` shares the full width between the tabs. */
export const FittedTabs: Story = {
  render: () => (
    <div className='flex flex-col gap-10'>
      <Tabs defaultValue='day'>
        <TabsList fitted>
          {['Day', 'Week', 'Month', 'Year'].map((tab) => <TabsTrigger key={tab} value={tab.toLowerCase()}>{tab}</TabsTrigger>)}
        </TabsList>
        {['day', 'week', 'month', 'year'].map((tab) => <TabsContent key={tab} value={tab} className='text-muted-foreground'>The {tab} view.</TabsContent>)}
      </Tabs>
      <Tabs defaultValue='week'>
        <TabsList variant='outline' fitted>
          {['Day', 'Week', 'Month', 'Year'].map((tab) => <TabsTrigger key={tab} value={tab.toLowerCase()}>{tab}</TabsTrigger>)}
        </TabsList>
        {['day', 'week', 'month', 'year'].map((tab) => <TabsContent key={tab} value={tab} className='rounded-md border p-4 text-muted-foreground'>The {tab} view. The last tab reaches the end, so its corner joins the panel too.</TabsContent>)}
      </Tabs>
    </div>
  ),
}

/** A breadcrumb to the current run. */
export const Breadcrumbs: Story = {
  render: () => (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href='#'>Projects</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbLink href='#'>Supplier invoices</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Run 2026-11-27-1</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
}

/** Pagination with three page buttons. */
export const Pages: Story = {
  render: function PagesStory () {
    const [page, setPage] = useState(1)

    return <Pagination page={page} pageCount={16} onPageChange={setPage} />
  },
}

/** The website's main navigation, with a products panel. */
export const SiteNavigation: Story = {
  // On the Docs page the story gets its own frame, so the open panel has room.
  parameters: { density: 'web', docs: { story: { inline: false, iframeHeight: 360 } } },
  render:     () => (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className='m-0 grid w-[360px] list-none gap-1 p-0'>
              {['pargic', 'daygic', 'ingic'].map((name) => <li key={name}><NavigationMenuLink href='#'>{name}</NavigationMenuLink></li>)}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem><NavigationMenuLink href='#'>Services</NavigationMenuLink></NavigationMenuItem>
        <NavigationMenuItem><NavigationMenuLink href='#'>Docs</NavigationMenuLink></NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
}

/** The menubar of a desktop window. */
export const DesktopMenubar: Story = {
  parameters: { density: 'desk' },
  render:     () => (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Open media<MenubarShortcut>Ctrl O</MenubarShortcut></MenubarItem>
          <MenubarItem>Save flow<MenubarShortcut>Ctrl S</MenubarShortcut></MenubarItem>
          <MenubarSeparator />
          <MenubarItem>Quit</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      {['Edit', 'View', 'Flow', 'Help'].map((menu) => (
        <MenubarMenu key={menu}>
          <MenubarTrigger>{menu}</MenubarTrigger>
          <MenubarContent><MenubarItem>{menu} item</MenubarItem></MenubarContent>
        </MenubarMenu>
      ))}
    </Menubar>
  ),
}

/** The menu toggle: press it to twirl the hamburger into an X and back. */
export const MenuToggle: Story = {
  render: function MenuToggleStory () {
    const [open, setOpen] = useState<boolean | undefined>(undefined)

    return (
      <button
        type='button'
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen(!open)}
        className='grid size-16 cursor-pointer place-items-center rounded-xl border bg-card text-foreground'
      >
        <MenuIcon open={open} className='size-8' />
      </button>
    )
  },
}

const SETUP_STEPS = [
  { title: 'Device', description: 'Simulated' },
  { title: 'Models', description: '2 of 3 downloaded' },
  { title: 'Your voice' },
  { title: 'Privacy' },
]

/** A step that runs by itself is busy, and a step that failed says so: for a setup that downloads and installs something. */
export const StepperStatus: Story = {
  render: () => (
    <div className='flex flex-col gap-8'>
      <Stepper orientation='vertical' current={1} steps={[{ title: 'Download', description: '1.1 GB' }, { title: 'Check the files', description: '212 of 480 files', status: 'busy' }, { title: 'Start the engine' }]} />
      <Stepper orientation='vertical' current={1} steps={[{ title: 'Download', description: '1.1 GB' }, { title: 'Check the files', description: 'A file does not match its hash.', status: 'error' }, { title: 'Start the engine' }]} />
      <Stepper current={0} steps={[{ title: 'Connect', status: 'busy' }, { title: 'Sign in' }, { title: 'Done' }]} />
    </div>
  ),
}

/** A stepper shows the progress of a setup flow. Pick a done step to go back to it. */
export const Steppers: Story = {
  render: function Render () {
    const [current, setCurrent] = useState(1)

    return (
      <div className='flex flex-col gap-8'>
        <Stepper steps={SETUP_STEPS} current={current} onStepSelect={setCurrent} />
        <Stepper steps={SETUP_STEPS} current={current} orientation='vertical' onStepSelect={setCurrent} />
        <div className='flex gap-2'>
          <Button variant='outline' onClick={() => setCurrent((step) => Math.max(0, step - 1))}>Back</Button>
          <Button onClick={() => setCurrent((step) => Math.min(SETUP_STEPS.length, step + 1))}>Continue</Button>
        </div>
      </div>
    )
  },
}
