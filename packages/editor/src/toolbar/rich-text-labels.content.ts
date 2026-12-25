import type { RichTextTool } from './rich-text-tool.contract'

/** The words of the toolbar: a name for each tool, and for the actions inside its menus and popovers. */
export type RichTextLabels = Record<RichTextTool, string> & {
  toolbar:           string
  /** The menu of the text formats, on a phone. */
  formats:           string
  /** The menu of the lists, quote and other blocks, on a phone. */
  blocks:            string
  /** The menu of the alignments, on a phone. */
  alignment:         string
  paragraph:         string
  heading1:          string
  heading2:          string
  heading3:          string
  heading4:          string
  heading5:          string
  heading6:          string
  linkUrl:           string
  linkApply:         string
  linkRemove:        string
  colorDefault:      string
  tableInsert:       string
  tableRowAbove:     string
  tableRowBelow:     string
  tableRowDelete:    string
  tableColumnLeft:   string
  tableColumnRight:  string
  tableColumnDelete: string
  tableMergeCells:   string
  tableSplitCell:    string
  tableHeaderRow:    string
  tableHeaderColumn: string
  tableDelete:       string
}

/** The English words of the toolbar. Pass `labels` to the editor to translate any of them. */
export const DEFAULT_RICH_TEXT_LABELS: RichTextLabels = {
  toolbar:           'Formatting',
  formats:           'Text format',
  blocks:            'Lists and blocks',
  alignment:         'Alignment',
  undo:              'Undo',
  redo:              'Redo',
  heading:           'Text style',
  bold:              'Bold',
  italic:            'Italic',
  underline:         'Underline',
  strike:            'Strikethrough',
  code:              'Inline code',
  subscript:         'Subscript',
  superscript:       'Superscript',
  highlight:         'Highlight',
  textColor:         'Text colour',
  clearFormatting:   'Clear formatting',
  bulletList:        'Bulleted list',
  orderedList:       'Numbered list',
  taskList:          'Checklist',
  indent:            'Indent',
  outdent:           'Outdent',
  blockquote:        'Quote',
  codeBlock:         'Code block',
  horizontalRule:    'Divider',
  link:              'Link',
  table:             'Table',
  alignLeft:         'Align left',
  alignCenter:       'Align centre',
  alignRight:        'Align right',
  alignJustify:      'Justify',
  paragraph:         'Paragraph',
  heading1:          'Heading 1',
  heading2:          'Heading 2',
  heading3:          'Heading 3',
  heading4:          'Heading 4',
  heading5:          'Heading 5',
  heading6:          'Heading 6',
  linkUrl:           'Link address',
  linkApply:         'Apply',
  linkRemove:        'Remove link',
  colorDefault:      'Default colour',
  tableInsert:       'Insert table',
  tableRowAbove:     'Insert row above',
  tableRowBelow:     'Insert row below',
  tableRowDelete:    'Delete row',
  tableColumnLeft:   'Insert column left',
  tableColumnRight:  'Insert column right',
  tableColumnDelete: 'Delete column',
  tableMergeCells:   'Merge cells',
  tableSplitCell:    'Split cell',
  tableHeaderRow:    'Header row',
  tableHeaderColumn: 'Header column',
  tableDelete:       'Delete table',
}
