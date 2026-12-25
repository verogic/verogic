import { CheckIcon } from '@verogic/icons'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@verogic/react'
import type { Editor } from '@tiptap/react'
import { useRef } from 'react'
import { BUTTON_TOOLS } from './button-tools.config'
import type { ToolGroup } from './compact-items.policy'
import type { RichTextLabels } from './rich-text-labels.content'
import { ToolbarButton } from './toolbar-button.component'

/** Props of {@link ToolGroupMenu}. */
export interface ToolGroupMenuProps {
  editor: Editor
  /** The tools of the menu. */
  group:  ToolGroup
  /** Whether each tool can run, and whether its format is on where the cursor is. */
  state:  Readonly<Record<string, { enabled: boolean, active: boolean | undefined } | undefined>>
  labels: RichTextLabels
}

/**
 * A menu of related tools, for a toolbar that must fit a phone. Its button shows the first format that is on where the
 * cursor is. After a choice, the focus goes back to the text and not to the button, so the person can type on.
 *
 * @param props - The editor, the tools with their state, and the labels.
 * @returns The menu.
 */
export function ToolGroupMenu ({ editor, group, state, labels }: ToolGroupMenuProps) {
  const chosenRef = useRef(false)
  const active = group.tools.filter((tool) => state[tool]?.active)
  const name = labels[group.group]

  return (
    <DropdownMenu modal={false} onOpenChange={(open) => { if (open) chosenRef.current = false }}>
      <DropdownMenuTrigger asChild>
        <ToolbarButton
          label={active.length === 0 ? name : `${name}: ${active.map((tool) => labels[tool]).join(', ')}`}
          icon={BUTTON_TOOLS[active[0] ?? group.tools[0] ?? 'bold'].icon}
          data-active={active.length > 0 || undefined}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' onCloseAutoFocus={(event) => { if (chosenRef.current) event.preventDefault() }}>
        {group.tools.map((tool) => {
          const { icon, isActive, run } = BUTTON_TOOLS[tool]
          const checked = state[tool]?.active ?? false

          return (
            <DropdownMenuItem
              key={tool}
              disabled={!state[tool]?.enabled}
              {...(isActive !== undefined && { 'role': 'menuitemcheckbox', 'aria-checked': checked })}
              onSelect={() => {
                chosenRef.current = true
                run(editor)
              }}
            >
              {icon}{labels[tool]}{checked && <CheckIcon className='ms-auto' />}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
