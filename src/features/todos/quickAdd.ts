import type { Priority } from './types.ts'

export interface ParsedTask {
  title: string
  due?: string
  priority?: Priority
  tags: string[]
}

const WEEKDAY_ABBR = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/** Local calendar date as `YYYY-MM-DD`. */
export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  next.setDate(next.getDate() + days)
  return next
}

function weekdayIndex(word: string): number {
  return WEEKDAY_ABBR.indexOf(word.toLowerCase().slice(0, 3))
}

interface DateRule {
  pattern: RegExp
  resolve: (match: RegExpMatchArray, now: Date) => Date | undefined
}

const PREP = String.raw`(?:(?:by|on|due|before)\s+)?`
const WEEKDAY_FULL = String.raw`(sunday|monday|tuesday|wednesday|thursday|friday|saturday)`
const WEEKDAY_ANY = String.raw`(sun|mon|tues?|wed|thu(?:rs?)?|fri|sat|sunday|monday|tuesday|wednesday|thursday|friday|saturday)`
const MONTH_RE = String.raw`(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)`

const DATE_RULES: DateRule[] = [
  {
    pattern: new RegExp(String.raw`\b${PREP}(\d{4})-(\d{2})-(\d{2})\b`, 'i'),
    resolve: (m) => new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])),
  },
  {
    pattern: new RegExp(String.raw`\b${PREP}today\b`, 'i'),
    resolve: (_m, now) => now,
  },
  {
    pattern: new RegExp(String.raw`\b${PREP}tonight\b`, 'i'),
    resolve: (_m, now) => now,
  },
  {
    pattern: new RegExp(String.raw`\b${PREP}tomorrow\b`, 'i'),
    resolve: (_m, now) => addDays(now, 1),
  },
  {
    pattern: new RegExp(String.raw`\b${PREP}(?:end of (?:the )?week|eow)\b`, 'i'),
    resolve: (_m, now) => addDays(now, (5 - now.getDay() + 7) % 7),
  },
  {
    pattern: new RegExp(String.raw`\b${PREP}next week\b`, 'i'),
    resolve: (_m, now) => addDays(now, (1 - now.getDay() + 7) % 7 || 7),
  },
  {
    pattern: new RegExp(String.raw`\bin (\d{1,3}) (day|week)s?\b`, 'i'),
    resolve: (m, now) => addDays(now, Number(m[1]) * (m[2].toLowerCase() === 'week' ? 7 : 1)),
  },
  {
    pattern: new RegExp(String.raw`\b${PREP}next ${WEEKDAY_ANY}\b`, 'i'),
    resolve: (m, now) => addDays(now, ((weekdayIndex(m[1]) - now.getDay() + 7) % 7) + 7),
  },
  {
    // Abbreviations ("fri") only count after a preposition, so "sat exam" stays a title.
    pattern: new RegExp(String.raw`\b(?:by|on|due|before)\s+${WEEKDAY_ANY}\b`, 'i'),
    resolve: (m, now) => addDays(now, (weekdayIndex(m[1]) - now.getDay() + 7) % 7),
  },
  {
    pattern: new RegExp(String.raw`\b${WEEKDAY_FULL}\b`, 'i'),
    resolve: (m, now) => addDays(now, (weekdayIndex(m[1]) - now.getDay() + 7) % 7),
  },
  {
    pattern: new RegExp(String.raw`\b${PREP}${MONTH_RE}\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b`, 'i'),
    resolve: (m, now) => {
      const month = MONTHS.indexOf(m[1].toLowerCase().slice(0, 3))
      const day = Number(m[2])
      if (day < 1 || day > 31) return undefined
      const candidate = new Date(now.getFullYear(), month, day)
      // A date already past this year most likely means next year.
      return candidate < addDays(now, 0) ? new Date(now.getFullYear() + 1, month, day) : candidate
    },
  },
]

const PRIORITY_RE = /(?:^|\s)(!high|!urgent|!!|!low|!)(?=\s|$)/i
const TAG_RE = /(?:^|\s)#([\p{L}\p{N}_-]+)/gu

/**
 * Turns plain English like "Grade CS101 midterms by Friday !high #grading" into a structured task.
 * Pure: pass `now` in so results are deterministic and testable.
 */
export function parseQuickAdd(input: string, now: Date): ParsedTask {
  let text = ` ${input} `
  let priority: Priority | undefined
  let due: string | undefined

  const p = text.match(PRIORITY_RE)
  if (p) {
    priority = p[1].toLowerCase() === '!low' ? 'low' : 'high'
    text = text.replace(PRIORITY_RE, ' ')
  }

  const tags: string[] = []
  for (const m of text.matchAll(TAG_RE)) {
    const tag = m[1].toLowerCase()
    if (!tags.includes(tag)) tags.push(tag)
  }
  text = text.replace(TAG_RE, ' ')

  for (const rule of DATE_RULES) {
    const m = text.match(rule.pattern)
    if (!m) continue
    const date = rule.resolve(m, now)
    if (!date || Number.isNaN(date.getTime())) continue
    due = toISODate(date)
    text = text.replace(rule.pattern, ' ')
    break
  }

  const title = text.replace(/\s+/g, ' ').trim()
  return { title, due, priority, tags }
}

/** "Today", "Tomorrow", "Fri, Dec 11" relative to `today` (`YYYY-MM-DD`). */
export function formatDue(due: string, today: string): string {
  if (due === today) return 'Today'
  const [y, m, d] = due.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const [ty, tm, td] = today.split('-').map(Number)
  const diff = Math.round((date.getTime() - new Date(ty, tm - 1, td).getTime()) / 86_400_000)
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}
