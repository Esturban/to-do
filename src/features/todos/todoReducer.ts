import type { Filter, Todo, TodoAction } from './types.ts'

/** Pure state transitions for the to-do list. Keep side effects (ids, time, storage) out of here. */
export function todoReducer(todos: Todo[], action: TodoAction): Todo[] {
  switch (action.type) {
    case 'add': {
      const title = action.title.trim()
      if (!title) return todos
      return [...todos, { id: action.id, title, completed: false, createdAt: action.createdAt }]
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

export function filterTodos(todos: Todo[], filter: Filter): Todo[] {
  switch (filter) {
    case 'active':
      return todos.filter((t) => !t.completed)
    case 'completed':
      return todos.filter((t) => t.completed)
    case 'all':
      return todos
  }
}
