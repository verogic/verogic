import { toCompactItems } from './compact-items.policy'

describe('toCompactItems', () => {
  it('folds the formats and the blocks into menus where their first tool stood, and drops the separators', () => {
    expect(toCompactItems(['bold', 'italic', 'textColor', '|', 'heading', 'bulletList', 'blockquote', 'link', '|', 'undo', 'redo'])).toEqual([
      { group: 'formats', tools: ['bold', 'italic'] }, 'textColor', 'heading', { group: 'blocks', tools: ['bulletList', 'blockquote'] }, 'link', 'undo', 'redo',
    ])
  })

  it('keeps a tool without company as a button', () => {
    expect(toCompactItems(['bold', '|', 'bulletList'])).toEqual(['bold', 'bulletList'])
  })
})
