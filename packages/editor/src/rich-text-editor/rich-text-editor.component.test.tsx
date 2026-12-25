import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Editor } from '@tiptap/react'
import { RichTextEditor } from './rich-text-editor.component'

describe('RichTextEditor', () => {
  it('shows only the chosen tools, in a named toolbar', () => {
    render(<RichTextEditor aria-label='Note' tools={['bold', 'italic', '|', 'table']} defaultValue='Hello' />)

    const toolbar = screen.getByRole('toolbar', { name: 'Formatting' })
    const names = [...toolbar.querySelectorAll('button')].map((button) => button.getAttribute('aria-label'))

    expect(names).toEqual(['Bold', 'Italic', 'Table'])
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveTextContent('Hello')
  })

  it('reads Markdown and writes the change back as Markdown', async () => {
    const onChange = jest.fn()
    let editor: Editor | undefined
    render(<RichTextEditor aria-label='Note' tools={['bold']} defaultValue='# Today' onChange={onChange} onEditorReady={(ready) => { editor = ready }} />)

    expect(screen.getByRole('heading', { level: 1, name: 'Today' })).toBeInTheDocument()

    await waitFor(() => { expect(editor).toBeDefined() })
    act(() => { editor?.commands.setTextSelection({ from: 1, to: 6 }) })
    await userEvent.click(screen.getByRole('button', { name: 'Bold' }))

    await waitFor(() => { expect(onChange).toHaveBeenLastCalledWith(expect.stringMatching(/^# \*\*Today\*\*\s*$/)) })
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('reads the JSON document and writes the change back as JSON, with underline kept', async () => {
    const onChange = jest.fn()
    let editor: Editor | undefined
    const doc = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Today', marks: [{ type: 'underline' }] }] }] }
    render(<RichTextEditor aria-label='Note' tools={['bold']} format='json' defaultValue={JSON.stringify(doc)} onChange={onChange} onEditorReady={(ready) => { editor = ready }} />)

    expect(screen.getByRole('textbox', { name: 'Note' }).querySelector('u')).toHaveTextContent('Today')

    await waitFor(() => { expect(editor).toBeDefined() })
    act(() => { editor?.commands.setTextSelection({ from: 1, to: 6 }) })
    await userEvent.click(screen.getByRole('button', { name: 'Bold' }))

    await waitFor(() => { expect(onChange).toHaveBeenCalled() })
    const written = JSON.parse(onChange.mock.lastCall[0] as string) as typeof doc
    expect(written.content[0]?.content[0]?.marks.map((mark) => mark.type).sort()).toEqual(['bold', 'underline'])
  })

  it('takes translated labels', () => {
    render(<RichTextEditor tools={['undo']} labels={{ toolbar: 'Formatação', undo: 'Desfazer' }} />)

    expect(screen.getByRole('toolbar', { name: 'Formatação' })).toContainElement(screen.getByRole('button', { name: 'Desfazer' }))
  })

  it('folds related tools into menus on a phone, and a choice in a menu formats the text', async () => {
    const wide = matchMedia
    globalThis.matchMedia = (query) => ({ ...wide(query), matches: query === '(width < 40rem)' })
    try {
      const onChange = jest.fn()
      let editor: Editor | undefined
      render(<RichTextEditor aria-label='Note' tools={['bold', 'italic', '|', 'bulletList', 'blockquote', '|', 'undo']} defaultValue='Today' onChange={onChange} onEditorReady={(ready) => { editor = ready }} />)

      const names = [...screen.getByRole('toolbar').querySelectorAll('button')].map((button) => button.getAttribute('aria-label'))
      expect(names).toEqual(['Text format', 'Lists and blocks', 'Undo'])

      await waitFor(() => { expect(editor).toBeDefined() })
      act(() => { editor?.commands.setTextSelection({ from: 1, to: 6 }) })
      await userEvent.click(screen.getByRole('button', { name: 'Text format' }))
      await userEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'Italic' }))

      await waitFor(() => { expect(onChange).toHaveBeenLastCalledWith(expect.stringMatching(/^\*Today\*\s*$/)) })
      expect(await screen.findByRole('button', { name: 'Text format: Italic' })).toBeInTheDocument()
    } finally {
      globalThis.matchMedia = wide
    }
  })

  it('hides the toolbar when read-only', () => {
    render(<RichTextEditor editable={false} defaultValue='Read me' />)

    expect(screen.queryByRole('toolbar')).not.toBeInTheDocument()
  })
})
