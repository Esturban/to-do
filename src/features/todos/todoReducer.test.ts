import { describe, expect, it } from 'vitest'
import { filterTodos, isOverdue, sortTodos, todoReducer } from './todoReducer.ts'
import type { Todo } from './types.ts'

const todo = (id: string, completed = false): Todo => ({
  id,
  title: `Task ${id}`,
  completed,
  createdAt: 0,
})

describe('todoReducer', () => {
  it('adds a trimmed todo', () => {
    const next = todoReducer([], { type: 'add', title: '  Buy milk ', id: 'a', createdAt: 1 })
    expect(next).toEqual([{ id: 'a', title: 'Buy milk', completed: false, createdAt: 1 }])
  })

  it('ignores blank titles on add', () => {
    const state = [todo('a')]
    expect(todoReducer(state, { type: 'add', title: '   ', id: 'b', createdAt: 1 })).toBe(state)
  })

  it('toggles a single todo', () => {
    const next = todoReducer([todo('a'), todo('b')], { type: 'toggle', id: 'b' })
    expect(next.map((t) => t.completed)).toEqual([false, true])
  })

  it('edits a title, and removes the todo when edited to blank', () => {
    const state = [todo('a'), todo('b')]
    expect(todoReducer(state, { type: 'edit', id: 'a', title: ' New ' })[0].title).toBe('New')
    expect(todoReducer(state, { type: 'edit', id: 'a', title: '' })).toEqual([todo('b')])
  })

  it('removes, toggles all and clears completed', () => {
    const state = [todo('a'), todo('b', true)]
    expect(todoReducer(state, { type: 'remove', id: 'a' })).toEqual([todo('b', true)])
    expect(
      todoReducer(state, { type: 'toggleAll', completed: true }).every((t) => t.completed),
    ).toBe(true)
    expect(todoReducer(state, { type: 'clearCompleted' })).toEqual([todo('a')])
  })
})

describe('filterTodos', () => {
  const state = [todo('a'), todo('b', true)]

  it.each([
    ['all', ['a', 'b']],
    ['active', ['a']],
    ['completed', ['b']],
  ] as const)('filter %s', (filter, ids) => {
    expect(filterTodos(state, filter, '2026-12-08').map((t) => t.id)).toEqual(ids)
  })

  it('"week" keeps open todos due within 7 days, including overdue ones', () => {
    const dated = [
      { ...todo('overdue'), due: '2026-12-01' },
      { ...todo('soon'), due: '2026-12-15' },
      { ...todo('later'), due: '2026-12-16' },
      { ...todo('undated') },
      { ...todo('done', true), due: '2026-12-09' },
    ]
    expect(filterTodos(dated, 'week', '2026-12-08').map((t) => t.id)).toEqual(['overdue', 'soon'])
  })

  it('narrows by tag', () => {
    const tagged = [{ ...todo('a'), tags: ['grading'] }, todo('b')]
    expect(filterTodos(tagged, 'all', '2026-12-08', 'grading').map((t) => t.id)).toEqual(['a'])
  })
})

describe('add with parsed details', () => {
  it('stores due, priority and tags', () => {
    const next = todoReducer([], {
      type: 'add',
      id: 'x',
      createdAt: 1,
      title: 'Grade',
      due: '2026-12-11',
      priority: 'high',
      tags: ['grading'],
    })
    expect(next[0]).toMatchObject({ due: '2026-12-11', priority: 'high', tags: ['grading'] })
  })
})

describe('sortTodos / isOverdue', () => {
  it('puts open, high-priority, soonest-due first', () => {
    const list = [
      { ...todo('done', true), priority: 'high' as const },
      { ...todo('plain') },
      { ...todo('late'), due: '2026-12-20' },
      { ...todo('soon'), due: '2026-12-09' },
      { ...todo('urgent'), priority: 'high' as const },
      { ...todo('low'), priority: 'low' as const },
    ]
    expect(sortTodos(list).map((t) => t.id)).toEqual([
      'urgent',
      'soon',
      'late',
      'plain',
      'low',
      'done',
    ])
  })

  it('flags open todos due before today', () => {
    expect(isOverdue({ ...todo('a'), due: '2026-12-07' }, '2026-12-08')).toBe(true)
    expect(isOverdue({ ...todo('a'), due: '2026-12-08' }, '2026-12-08')).toBe(false)
    expect(isOverdue({ ...todo('a', true), due: '2026-12-01' }, '2026-12-08')).toBe(false)
  })
})
