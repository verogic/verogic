import type { RichTextTool, RichTextToolbarItem } from './rich-text-tool.contract'

/** A menu that holds related tools on a narrow screen. */
export type ToolGroupName = 'formats' | 'blocks' | 'alignment'

/** The tools that fold into one menu, in the order of the toolbar. */
export interface ToolGroup {
  group: ToolGroupName
  tools: readonly GroupedTool[]
}

const GROUPS = {
  formats:   ['bold', 'italic', 'underline', 'strike', 'code', 'subscript', 'superscript', 'highlight', 'clearFormatting'],
  blocks:    ['bulletList', 'orderedList', 'taskList', 'outdent', 'indent', 'blockquote', 'codeBlock', 'horizontalRule'],
  alignment: ['alignLeft', 'alignCenter', 'alignRight', 'alignJustify'],
} as const satisfies Record<ToolGroupName, readonly RichTextTool[]>

/** A tool that a menu can hold. */
export type GroupedTool = typeof GROUPS[ToolGroupName][number]

const GROUP_NAMES = Object.keys(GROUPS) as ToolGroupName[]

/**
 * Folds related tools into menus, so the toolbar fits one row on a phone. A menu stands where its first tool stood, a
 * tool without company stays a button, and the separators go.
 *
 * @param items - The toolbar items of a wide screen.
 * @returns The tools and the menus, in order.
 */
export function toCompactItems (items: readonly RichTextToolbarItem[]): (RichTextTool | ToolGroup)[] {
  const tools = items.filter((item) => item !== '|')
  const groups = GROUP_NAMES.map((group) => ({ group, tools: tools.filter((tool): tool is GroupedTool => (GROUPS[group] as readonly RichTextTool[]).includes(tool)) }))

  const compact: (RichTextTool | ToolGroup)[] = []
  for (const tool of tools) {
    const group = groups.find((one) => one.tools.length > 1 && (one.tools as readonly RichTextTool[]).includes(tool))
    if (group === undefined) compact.push(tool)
    else if (group.tools[0] === tool) compact.push(group)
  }

  return compact
}
