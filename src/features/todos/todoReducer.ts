import { addDays, fromISODate, toISODate } from './quickAdd.ts'
import type { Filter, Todo, TodoAction } from './types.ts'

/** Pure state transitions for the to-do list. Keep side effects (ids, time, storage) out of here. */
export function todoReducer(todos: Todo[], action: TodoAction): Todo[] {
  switch (action.type) {
    case 'add': {
      const title = action.title.trim()
      if (!title) return todos
      const todo: Todo = { id: action.id, title, completed: false, createdAt: action.createdAt }
      if (action.due) todo.due = action.due
      if (action.priority) todo.priority = action.priority
      if (action.tags?.length) todo.tags = action.tags
      return [...todos, todo]
    }
    case 'toggle':
      return todos.map((t) => (t.id === action.id ? { ...t, completed: !t.completed } : t))
    case 'edit': {
      const title = action.title.trim()
      if (!title) return todos.filter((t) => t.id !== action.id)
      return todos.map((t) => (t.id === action.id ? { ...t, title } : t))
    }
    case 'remove':
      return todos.filter((t) => t.id !== action.id)
    case 'toggleAll':
      return todos.map((t) => ({ ...t, completed: action.completed }))
    case 'clearCompleted':
      return todos.filter((t) => !t.completed)
  }
}

/** `today` is a `YYYY-MM-DD` local date; "week" means open and due within the next 7 days (or overdue). */
export function filterTodos(todos: Todo[], filter: Filter, today: string, tag?: string): Todo[] {
  const byTag = tag ? todos.filter((t) => t.tags?.includes(tag)) : todos
  switch (filter) {
    case 'active':
      return byTag.filter((t) => !t.completed)
    case 'completed':
      return byTag.filter((t) => t.completed)
    case 'week': {
      const end = toISODate(addDays(fromISODate(today), 7))
      return byTag.filter((t) => !t.completed && t.due !== undefined && t.due <= end)
    }
    case 'all':
      return byTag
  }
}

const PRIORITY_RANK = { high: 0, undefined: 1, low: 2 } as const

/** Open before done, then high priority first, then soonest due date; otherwise keeps insertion order. */
export function sortTodos(todos: Todo[]): Todo[] {
  return [...todos].sort(
    (a, b) =>
      Number(a.completed) - Number(b.completed) ||
      PRIORITY_RANK[`${a.priority}`] - PRIORITY_RANK[`${b.priority}`] ||
      (a.due ?? '9999').localeCompare(b.due ?? '9999'),
  )
}

export function isOverdue(todo: Todo, today: string): boolean {
  return !todo.completed && todo.due !== undefined && todo.due < today
}
