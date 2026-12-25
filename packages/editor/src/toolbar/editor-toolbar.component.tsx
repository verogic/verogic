import { cn, Separator, useMediaQuery } from '@verogic/react'
import { type Editor, useEditorState } from '@tiptap/react'
import type { KeyboardEvent } from 'react'
import { BUTTON_TOOLS, type MenuTool } from './button-tools.config'
import { toCompactItems } from './compact-items.policy'
import { HeadingMenu } from './heading-menu.component'
import { LinkPopover } from './link-popover.component'
import type { RichTextLabels } from './rich-text-labels.content'
import type { RichTextTool, RichTextToolbarItem } from './rich-text-tool.contract'
import { TableMenu } from './table-menu.component'
import { TextColorMenu } from './text-color-menu.component'
import { ToolGroupMenu } from './tool-group-menu.component'
import { ToolbarButton } from './toolbar-button.component'

/** Props of {@link EditorToolbar}. */
export interface EditorToolbarProps {
  editor: Editor
  /** The tools, in order, with `|` between groups. */
  items:  readonly RichTextToolbarItem[]
  labels: RichTextLabels
}

/** A screen narrower than the `sm` breakpoint, such as a phone. */
const NARROW = '(width < 40rem)'

const MENU_TOOLS = new Set<RichTextTool>(['heading', 'link', 'table', 'textColor'] satisfies MenuTool[])

/**
 * Moves the focus between the toolbar buttons with the arrow keys, Home and End.
 *
 * @param event - The key event on the toolbar.
 */
function moveFocus (event: KeyboardEvent<HTMLDivElement>): void {
  const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
  if (!keys.includes(event.key)) return
  const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')]
  const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
  const forward = (event.key === 'ArrowRight') !== (getComputedStyle(event.currentTarget).direction === 'rtl')
  const next = { Home: 0, End: buttons.length - 1 }[event.key] ?? (index + (forward ? 1 : -1) + buttons.length) % buttons.length
  event.preventDefault()
  buttons[next]?.focus()
}

/**
 * The toolbar of the rich-text editor: the chosen tools, each showing whether its format is on where the cursor is.
 * On a phone, related tools fold into menus and the buttons share one row. It follows the ARIA toolbar pattern: the left and right arrow keys move between its buttons, Home and End jump.
 *
 * @param props - The editor, the toolbar items and the labels.
 * @returns The toolbar.
 */
export function EditorToolbar ({ editor, items, labels }: EditorToolbarProps) {
  const compact = useMediaQuery(NARROW)
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      buttons: Object.fromEntries(items.filter((item) => item !== '|' && !MENU_TOOLS.has(item)).map((item) => {
        const tool = BUTTON_TOOLS[item as Exclude<RichTextTool, MenuTool>]

        return [item, { enabled: current.isEditable && tool.canRun(current), active: tool.isActive?.(current) }]
      })),
      level:   ([1, 2, 3, 4, 5, 6] as const).find((level) => current.isActive('heading', { level })) ?? 0,
      href:    current.isActive('link') ? String(current.getAttributes('link').href) : undefined,
      color:   current.getAttributes('textStyle').color as string | undefined,
      inTable: current.isActive('table'),
    }),
  })

  return (
    <div role='toolbar' aria-label={labels.toolbar} data-slot='editor-toolbar' className={cn('flex flex-wrap items-center gap-0.5 border-b border-border p-1', compact && '[&>button]:min-w-[36px] [&>button]:flex-1 [&>button]:px-0')} onKeyDown={moveFocus}>
      {(compact ? toCompactItems(items) : items).map((item, index) => {
        if (typeof item === 'object') return <ToolGroupMenu key={item.group} editor={editor} group={item} state={state.buttons} labels={labels} />
        const key = `${item}-${String(index)}`
        if (item === '|') return <Separator key={key} orientation='vertical' className='mx-1 h-5' />
        if (item === 'heading') return <HeadingMenu key={key} editor={editor} level={state.level} labels={labels} />
        if (item === 'link') return <LinkPopover key={key} editor={editor} href={state.href} labels={labels} />
        if (item === 'table') return <TableMenu key={key} editor={editor} inTable={state.inTable} labels={labels} />
        if (item === 'textColor') return <TextColorMenu key={key} editor={editor} color={state.color} labels={labels} />
        const tool = BUTTON_TOOLS[item]
        const button = state.buttons[item]

        return <ToolbarButton key={key} label={labels[item]} icon={tool.icon} shortcut={tool.shortcut} pressed={button?.active} disabled={!button?.enabled} onClick={() => { tool.run(editor) }} />
      })}
    </div>
  )
}
