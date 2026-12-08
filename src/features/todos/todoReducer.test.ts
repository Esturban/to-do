import { describe, expect, it } from 'vitest'
import { filterTodos, todoReducer } from './todoReducer.ts'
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
    expect(filterTodos(state, filter).map((t) => t.id)).toEqual(ids)
  })
})
