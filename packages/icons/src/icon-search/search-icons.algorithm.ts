import { ICON_CATEGORIES, ICON_NAMES, type IconName } from '../icon-catalogue/index.ts'
import { WORD_TERMS } from './icon-terms.content.ts'

/** The searchable words of one icon: the words of its name, and the terms and category those words bring. */
interface IconTerms {
  readonly words: readonly string[]
  readonly terms: readonly string[]
}

const CATEGORY_OF: ReadonlyMap<string, string> = new Map(
  Object.entries(ICON_CATEGORIES).flatMap(([category, names]) => names.map((name) => [name, category] as const)),
)

const cache = new Map<string, IconTerms>()

/** Gives the name words and the extra terms of an icon, built once and kept. */
function termsOf (name: string): IconTerms {
  const known = cache.get(name)
  if (known) return known
  const words = name.split('-')
  const category = CATEGORY_OF.get(name)
  const terms = [...new Set([...words.flatMap((word) => WORD_TERMS[word] ?? []), ...(category ? [category] : [])])]
  const entry = { words, terms }
  cache.set(name, entry)

  return entry
}

/** Tells if two words differ by at most one letter added, removed, changed or swapped with its neighbour. */
function withinOneEdit (a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  if (i === a.length || i === b.length) return Math.abs(a.length - b.length) <= 1
  const swapped = a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)

  return swapped || a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1)
}

/** The score of each kind of match. A whole term beats the start of a name word: "bin" finds `trash` before `binary`. */
const SCORES = {
  name: { exact: 8, start: 5, part: 3, typo: 2 },
  term: { exact: 6, start: 3, part: 2, typo: 1 },
} as const

/** Scores how well one query word matches one candidate word: 0 means no match. */
function wordScore (query: string, candidate: string, scores: typeof SCORES[keyof typeof SCORES]): number {
  if (candidate === query) return scores.exact
  if (candidate.startsWith(query)) return scores.start
  if (query.length >= 3 && candidate.includes(query)) return scores.part
  if (query.length >= 4 && withinOneEdit(query, candidate)) return scores.typo

  return 0
}

/** Scores one query word against an icon: the best match among its name words and its terms. */
function queryWordScore (query: string, icon: IconTerms): number {
  let best = 0
  for (const word of icon.words) best = Math.max(best, wordScore(query, word, SCORES.name))
  for (const term of icon.terms) {
    for (const part of term.split(' ')) best = Math.max(best, wordScore(query, part, SCORES.term))
  }

  return best
}

/** Scores an icon against every query word: 0 when one word does not match. */
function iconScore (name: string, words: readonly string[], whole: string): number {
  const icon = termsOf(name)
  let score = name === whole ? 100 : (name.startsWith(`${whole}-`) ? 20 : 0)
  for (const word of words) {
    const found = queryWordScore(word, icon)
    if (found === 0) return 0
    score += found
  }

  return score
}

/**
 * Gives the search terms of an icon: the words of its name, then the synonyms of those words and the
 * icon's category. A picker can show them, and a test can check them.
 *
 * @param name - The icon name.
 * @returns The words and terms that find the icon, without repeats.
 */
export function iconSearchTerms (name: IconName): readonly string[] {
  const { words, terms } = termsOf(name)

  return [...new Set([...words, ...terms])]
}

/**
 * Finds the icons that match a search text. The search does not need the exact name: every word of the
 * text must start, or be part of, a word of the icon name or one of its terms ("bin" finds `trash`), and a
 * word of four letters or more may have one typing error ("sertings" finds `settings`). The best matches
 * come first: name words before terms, whole words before parts, short names before long ones. An empty text gives every icon.
 *
 * @param query - The search text, in any case. Words are split at spaces, hyphens and commas.
 * @param names - The icons to search. Default: every icon, in catalogue order.
 * @returns The matching icon names, best first, then shorter names, then catalogue order.
 */
export function searchIcons (query: string, names: readonly IconName[] = ICON_NAMES): IconName[] {
  const words = query.toLowerCase().split(/[\s,-]+/).filter((word) => word !== '')
  if (words.length === 0) return [...names]
  const whole = query.trim().toLowerCase().replaceAll(/\s+/g, '-')
  const scored: { name: IconName, score: number, parts: number, index: number }[] = []

  for (const [index, name] of names.entries()) {
    const score = iconScore(name, words, whole)
    if (score > 0) scored.push({ name, score, parts: name.split('-').length, index })
  }

  return scored.sort((a, b) => b.score - a.score || a.parts - b.parts || a.index - b.index).map(({ name }) => name)
}
