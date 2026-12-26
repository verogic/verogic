import { History } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../class-names'
import { Card, Switch } from '../ui'

/** The part a clause plays in a rule: what starts it (shown as "When"), what must be true ("If"), and what it does ("Then"). */
export type RuleClauseKind = 'trigger' | 'condition' | 'action'

/** One line of a {@link RuleCard}. */
export interface RuleClause {
  /** The part the line plays. */
  kind:  RuleClauseKind
  /** The line in plain words, such as "solar power is above 1.5 kW". */
  text:  ReactNode
  /** A lucide icon for the thing the line is about. */
  icon?: ReactNode
}

/** The words of a {@link RuleCard}, for another language. */
export interface RuleCardLabels {
  /** The word before the trigger. Default "When". */
  trigger:   string
  /** The word before a condition. Default "If". */
  condition: string
  /** The word before an action. Default "Then". */
  action:    string
  /** The start of the line that says why the rule ran. */
  lastRun:   string
  /** What the card says when the rule did not run yet. */
  neverRan:  string
  /** The name of the switch, before the name of the rule. */
  enabled:   string
}

const DEFAULT_LABELS: RuleCardLabels = { trigger: 'When', condition: 'If', action: 'Then', lastRun: 'Why it ran', neverRan: 'It did not run yet.', enabled: 'Turn on' }

const kindClassName: Record<RuleClauseKind, string> = {
  trigger:   'bg-brand-soft text-brand-text',
  condition: 'bg-muted text-muted-foreground',
  action:    'bg-success-soft text-success',
}

/** Props of {@link RuleCard}. */
export interface RuleCardProps {
  /** The name of the rule, such as "Charge the car with solar". */
  name:             string
  /** The lines of the rule, in reading order: the trigger, then any condition, then each action. */
  clauses:          readonly RuleClause[]
  /** Whether the rule is on. */
  enabled:          boolean
  /** Called when the person flips the switch. Without it, the card shows no switch. */
  onEnabledChange?: (enabled: boolean) => void
  /**
   * The last run: when it ran and why, in plain words, such as "Solar power was 1.8 kW at 11:42". Null says that
   * the rule did not run yet. Without it, the card has no such line.
   */
  lastRun?:         { time: ReactNode, reason: ReactNode } | null
  /** Buttons at the end of the foot, such as Edit or a menu. */
  actions?:         ReactNode
  /** The words of the card. Default English. */
  labels?:          Partial<RuleCardLabels>
  className?:       string
}

/**
 * A rule that a person can read: one line for what starts it ("When"), one for each condition ("If") and one for each
 * action ("Then"), with a switch that turns the rule on and off, and a foot that says why it ran the last time. A
 * rule that is off is faded, and its switch stays clear.
 *
 * @param props - The name, the lines, the switch state and handler, the last run, the actions and the words.
 * @returns The card.
 */
export function RuleCard ({ name, clauses, enabled, onEnabledChange, lastRun, actions, labels, className }: RuleCardProps) {
  const text = { ...DEFAULT_LABELS, ...labels }

  return (
    <Card data-slot='rule-card' data-enabled={enabled || undefined} className={className}>
      <div className='flex items-center justify-between gap-3 px-4 pt-4'>
        <h3 className={cn('m-0 type-h4', !enabled && 'text-muted-foreground')}>{name}</h3>
        {onEnabledChange && <Switch checked={enabled} onCheckedChange={onEnabledChange} aria-label={`${text.enabled} ${name}`} />}
      </div>
      <ol className={cn('m-0 flex list-none flex-col gap-2 px-4 py-3', !enabled && 'opacity-60')}>
        {clauses.map((clause, index) => (
          // eslint-disable-next-line @eslint-react/no-array-index-key -- the lines of a rule have no id, and their order is their meaning.
          <li key={index} data-kind={clause.kind} className='flex items-start gap-2.5 text-sm'>
            <span className={cn('mt-px w-12 shrink-0 rounded-sm py-0.5 text-center text-xs font-semibold', kindClassName[clause.kind])}>{text[clause.kind]}</span>
            {clause.icon && <span aria-hidden='true' className='mt-0.5 flex shrink-0 text-muted-foreground [&_svg]:size-4'>{clause.icon}</span>}
            <span className='min-w-0'>{clause.text}</span>
          </li>
        ))}
      </ol>
      {(lastRun !== undefined || actions) && (
        <div className='mt-auto flex items-center justify-between gap-3 border-t bg-muted px-4 py-2.5'>
          {lastRun !== undefined && (
            <p data-slot='rule-card-last-run' className='m-0 flex min-w-0 items-start gap-2 text-[0.8125rem] text-muted-foreground'>
              <History aria-hidden='true' className='mt-0.5 size-3.5 shrink-0' />
              {lastRun === null
                ? <span>{text.neverRan}</span>
                : <span><span className='font-medium text-foreground'>{text.lastRun}, {lastRun.time}:</span> {lastRun.reason}</span>}
            </p>
          )}
          {actions && <div className='ms-auto flex shrink-0 items-center gap-1'>{actions}</div>}
        </div>
      )}
    </Card>
  )
}
