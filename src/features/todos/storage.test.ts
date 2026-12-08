import { describe, expect, it } from 'vitest'
import { STORAGE_KEY, loadTodos, saveTodos } from './storage.ts'

describe('storage', () => {
  it('round-trips todos', () => {
    const todos = [{ id: 'a', title: 'A', completed: true, createdAt: 1 }]
    saveTodos(todos)
    expect(loadTodos()).toEqual(todos)
  })

  it('returns [] for missing or corrupt data', () => {
    expect(loadTodos()).toEqual([])
    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(loadTodos()).toEqual([])
  })

  it('drops entries with the wrong shape', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ id: 'a', title: 'A', completed: false, createdAt: 1 }, { id: 1 }]),
    )
    expect(loadTodos()).toHaveLength(1)
  })
})
