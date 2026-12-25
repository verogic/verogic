# @verogic/editor

The verogic rich-text editor for React. It is TipTap 3 with a toolbar that you choose tool by tool. The toolbar
uses verogic icons and verogic components. The editor reads and writes Markdown (the default), HTML or the TipTap JSON document.

## Install

```sh
npm install @verogic/editor @verogic/react @verogic/icons
```

The editor uses the classes of `@verogic/react`, so let Tailwind scan it next to `@verogic/react`:

```css
@import "tailwindcss";
@import "@verogic/react/tokens.css";
@source "../node_modules/@verogic/react";
@source "../node_modules/@verogic/editor";
```

## Use

```tsx
import { RICH_TEXT_PRESETS, RichTextEditor } from '@verogic/editor'

<RichTextEditor
  aria-label='Note'
  tools={RICH_TEXT_PRESETS.standard}
  value={markdown}
  onChange={setMarkdown}
  placeholder='Write something…'
/>
```

| Prop | What it does |
|---|---|
| `tools` | The toolbar items, in order. Put `'\|'` between groups. The default is `RICH_TEXT_PRESETS.standard`. An empty list hides the toolbar. |
| `value` / `defaultValue` | The content, controlled or uncontrolled. |
| `format` | `markdown` (default), `html` or `json` (the TipTap document as a JSON string). It applies to `value`, `defaultValue` and `onChange`. |
| `onChange` | Gets the content in `format` after each change. |
| `editable` | Set it to `false` for read-only content without the toolbar. |
| `labels` | Replaces any toolbar word, for example a translation. `DEFAULT_RICH_TEXT_LABELS` holds the English words. |
| `extensions` | Extra TipTap extensions, for example mentions or wiki links. |
| `onEditorReady` | Gets the TipTap editor once it exists, for example for a word count. |

### On a phone

Below 40 rem the toolbar is one row. The text formats fold into one menu, the lists, quote and other blocks into a second,
and the alignments into a third. The labels `formats`, `blocks` and `alignment` name these menus.

### Tools

| Group | Tools |
|---|---|
| History | `undo`, `redo` |
| Text style | `heading` (a menu: paragraph and headings 1 to 6) |
| Marks | `bold`, `italic`, `underline`, `strike`, `code`, `subscript`, `superscript`, `highlight`, `textColor`, `clearFormatting` |
| Lists | `bulletList`, `orderedList`, `taskList`, `indent`, `outdent` |
| Alignment | `alignLeft`, `alignCenter`, `alignRight`, `alignJustify` |
| Blocks | `blockquote`, `codeBlock`, `horizontalRule` |
| Insert | `link` (a popover for the address), `table` (a menu that inserts a table and edits its rows, columns, cells and headers) |

The presets are `minimal` (for a comment box), `standard` (for a notes app) and `full` (for a document editor). To
change a preset, spread it:

```tsx
<RichTextEditor tools={[...RICH_TEXT_PRESETS.standard, '|', 'table']} />
```

The editor always loads every format, whatever the toolbar shows. This way, content keeps its formats in a smaller
toolbar. Markdown has no underline, colour or alignment, so choose `format='json'` (or `html`) when you need these. JSON keeps every format and needs no HTML parsing to store or read.

The toolbar follows the ARIA toolbar pattern: the arrow keys move between its buttons, and Home and End jump to the
first and last button. Each button has a tooltip with its name and its keyboard shortcut.
