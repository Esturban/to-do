import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { loadTodos, saveTodos } from './storage.ts'
import { filterTodos, todoReducer } from './todoReducer.ts'
import type { Filter } from './types.ts'

export function useTodos() {
  const [todos, dispatch] = useReducer(todoReducer, undefined, () => loadTodos())
  const [filter, setFilter] = useState<Filter>('all')

  useEffect(() => {
    saveTodos(todos)
  }, [todos])

  const add = useCallback(
    (title: string) =>
      dispatch({ type: 'add', title, id: crypto.randomUUID(), createdAt: Date.now() }),
    [],
  )
  const toggle = useCallback((id: string) => dispatch({ type: 'toggle', id }), [])
  const edit = useCallback((id: string, title: string) => dispatch({ type: 'edit', id, title }), [])
  const remove = useCallback((id: string) => dispatch({ type: 'remove', id }), [])
  const toggleAll = useCallback(
    (completed: boolean) => dispatch({ type: 'toggleAll', completed }),
    [],
  )
  const clearCompleted = useCallback(() => dispatch({ type: 'clearCompleted' }), [])

  const visible = useMemo(() => filterTodos(todos, filter), [todos, filter])
  const activeCount = useMemo(() => todos.filter((t) => !t.completed).length, [todos])

  return {
    todos,
    visible,
    filter,
    setFilter,
    activeCount,
    add,
    toggle,
    edit,
    remove,
    toggleAll,
    clearCompleted,
  }
}
