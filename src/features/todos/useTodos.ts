import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { parseQuickAdd, toISODate } from './quickAdd.ts'
import { loadTodos, saveTodos } from './storage.ts'
import { filterTodos, sortTodos, todoReducer } from './todoReducer.ts'
import type { Filter } from './types.ts'

export function useTodos() {
  const [todos, dispatch] = useReducer(todoReducer, undefined, () => loadTodos())
  const [filter, setFilter] = useState<Filter>('all')
  const [tag, setTag] = useState<string | undefined>()
  const [today, setToday] = useState(() => toISODate(new Date()))

  // Keep "today" fresh so overdue highlighting is right if the tab stays open past midnight.
  useEffect(() => {
    const timer = setInterval(() => setToday(toISODate(new Date())), 60_000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    saveTodos(todos)
  }, [todos])

  /** Accepts plain English: dates, `!high`/`!low` and `#tags` are pulled out of the text. */
  const add = useCallback((input: string) => {
    const parsed = parseQuickAdd(input, new Date())
    dispatch({ type: 'add', ...parsed, id: crypto.randomUUID(), createdAt: Date.now() })
  }, [])
  const toggle = useCallback((id: string) => dispatch({ type: 'toggle', id }), [])
  const edit = useCallback((id: string, title: string) => dispatch({ type: 'edit', id, title }), [])
  const remove = useCallback((id: string) => dispatch({ type: 'remove', id }), [])
  const toggleAll = useCallback(
    (completed: boolean) => dispatch({ type: 'toggleAll', completed }),
    [],
  )
  const clearCompleted = useCallback(() => dispatch({ type: 'clearCompleted' }), [])

  const visible = useMemo(
    () => sortTodos(filterTodos(todos, filter, today, tag)),
    [todos, filter, today, tag],
  )
  const activeCount = useMemo(() => todos.filter((t) => !t.completed).length, [todos])
  const allTags = useMemo(() => [...new Set(todos.flatMap((t) => t.tags ?? []))].sort(), [todos])

  return {
    todos,
    visible,
    filter,
    setFilter,
    tag,
    setTag,
    allTags,
    today,
    activeCount,
    add,
    toggle,
    edit,
    remove,
    toggleAll,
    clearCompleted,
  }
}
