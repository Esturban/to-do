import { describe, expect, it } from 'vitest'
import { formatDue, parseQuickAdd } from './quickAdd.ts'

// Tuesday 8 December 2026, local time.
const NOW = new Date(2026, 11, 8, 13, 0)

describe('parseQuickAdd', () => {
  it('pulls out a weekday, priority and tag', () => {
    expect(parseQuickAdd('Grade CS101 midterms by Friday !high #grading', NOW)).toEqual({
      title: 'Grade CS101 midterms',
      due: '2026-12-11',
      priority: 'high',
      tags: ['grading'],
    })
  })

  it.each([
    ['Email TA today', 'Email TA', '2026-12-08'],
    ['Post slides tomorrow', 'Post slides', '2026-12-09'],
    ['Office hours next week', 'Office hours', '2026-12-14'],
    ['Review proposals in 3 days', 'Review proposals', '2026-12-11'],
    ['Submit grades in 2 weeks', 'Submit grades', '2026-12-22'],
    ['Faculty meeting on Mon', 'Faculty meeting', '2026-12-14'],
    ['Lab report due next friday', 'Lab report', '2026-12-18'],
    ['Write exam by Dec 15', 'Write exam', '2026-12-15'],
    ['Syllabus draft January 5th', 'Syllabus draft', '2027-01-05'],
    ['Grant deadline 2027-02-01', 'Grant deadline', '2027-02-01'],
    ['Wrap up end of week', 'Wrap up', '2026-12-11'],
  ])('%s', (input, title, due) => {
    expect(parseQuickAdd(input, NOW)).toMatchObject({ title, due })
  })

  it('leaves look-alike words in the title', () => {
    expect(parseQuickAdd('Mark 5 essays', NOW)).toEqual({ title: 'Mark 5 essays', tags: [] })
    expect(parseQuickAdd('Proctor sat exam', NOW).due).toBeUndefined()
  })

  it('supports low priority, !! and several tags', () => {
    expect(parseQuickAdd('Tidy inbox !low #admin #Admin #cs101', NOW)).toEqual({
      title: 'Tidy inbox',
      priority: 'low',
      tags: ['admin', 'cs101'],
    })
    expect(parseQuickAdd('Fix autograder !!', NOW).priority).toBe('high')
  })
})

describe('formatDue', () => {
  it('uses friendly relative words', () => {
    expect(formatDue('2026-12-08', '2026-12-08')).toBe('Today')
    expect(formatDue('2026-12-09', '2026-12-08')).toBe('Tomorrow')
    expect(formatDue('2026-12-07', '2026-12-08')).toBe('Yesterday')
    expect(formatDue('2026-12-11', '2026-12-08')).toBe('Fri, Dec 11')
  })
})
