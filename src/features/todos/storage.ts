import type { Todo } from './types.ts'

/**
 * Bump the version suffix when the stored shape changes incompatibly, and migrate in `loadTodos`.
 * `due`, `priority` and `tags` were added as optional fields, so v1 data still loads unchanged.
 */
export const STORAGE_KEY = 'todos:v1'

function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    typeof v.title === 'string' &&
    typeof v.completed === 'boolean' &&
    typeof v.createdAt === 'number' &&
    (v.due === undefined || (typeof v.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.due))) &&
    (v.priority === undefined || v.priority === 'high' || v.priority === 'low') &&
    (v.tags === undefined || (Array.isArray(v.tags) && v.tags.every((t) => typeof t === 'string')))
  )
}

export function loadTodos(storage: Storage = localStorage): Todo[] {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isTodo) : []
  } catch {
    return []
  }
}

export function saveTodos(todos: Todo[], storage: Storage = localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(todos))
  } catch {
    // Storage full or unavailable (e.g. private mode): keep working in memory.
  }
}
