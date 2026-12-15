import { ICON_NAMES } from '../icon-catalogue/index.ts'
import { WORD_TERMS } from './icon-terms.content.ts'
import { iconSearchTerms, searchIcons } from './search-icons.algorithm.ts'

describe('searchIcons', () => {
  it('gives every icon for an empty search', () => {
    expect(searchIcons('  ')).toEqual([...ICON_NAMES])
  })

  it('puts the exact name first', () => {
    expect(searchIcons('settings')[0]).toBe('settings')
  })

  it.each([
    ['loo', 'toilet'],
    ['soccer', 'football'],
    ['exhausted', 'face-tired'],
    ['medicine', 'pill'],
    ['sweep', 'broom'],
    ['spoon', 'spoon'],
  ])('finds the activity icon for "%s"', (query, name) => {
    expect(searchIcons(query).slice(0, 5)).toContain(name)
  })

  it('finds an icon by a term that is not in its name', () => {
    expect(searchIcons('bin')).toContain('trash')
    expect(searchIcons('gear')).toContain('settings')
  })

  it('finds an icon by the start of a word', () => {
    expect(searchIcons('calen')).toContain('calendar')
  })

  it('accepts one typing error in a longer word', () => {
    expect(searchIcons('sertings')).toContain('settings')
  })

  it('needs every word of the search to match', () => {
    const found = searchIcons('mail check')

    expect(found).toContain('mail-check')
    expect(found).not.toContain('mail')
  })

  it('ranks name words before terms', () => {
    const found = searchIcons('trash')

    expect(found).toContain('table-delete')
    expect(found.indexOf('trash')).toBeLessThan(found.indexOf('table-delete'))
  })

  it('ranks a whole term before the start of a name word', () => {
    const found = searchIcons('bin')

    expect(found.indexOf('trash')).toBeLessThan(found.indexOf('binary'))
  })

  it('searches only the names it is given', () => {
    expect(searchIcons('arrow', ['mail', 'arrow-up'])).toEqual(['arrow-up'])
  })

  it('finds an icon by its category', () => {
    expect(searchIcons('communication')).toContain('mail')
  })
})

describe('iconSearchTerms', () => {
  it('gives the name words, their terms and the category', () => {
    expect(iconSearchTerms('trash')).toEqual(expect.arrayContaining(['trash', 'bin', 'delete']))
  })

  it('has only lowercase terms', () => {
    const terms = Object.values(WORD_TERMS).flat()

    expect(terms.filter((term) => term !== term.toLowerCase())).toEqual([])
  })
})
