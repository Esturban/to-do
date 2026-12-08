export type Priority = 'high' | 'low'

export interface Todo {
  id: string
  title: string
  completed: boolean
  createdAt: number
  /** Local calendar date, `YYYY-MM-DD`. */
  due?: string
  priority?: Priority
  tags?: string[]
}

export type Filter = 'all' | 'active' | 'week' | 'completed'

export interface NewTodo {
  title: string
  due?: string
  priority?: Priority
  tags?: string[]
}

export type TodoAction =
  | ({ type: 'add'; id: string; createdAt: number } & NewTodo)
  | { type: 'toggle'; id: string }
  | { type: 'edit'; id: string; title: string }
  | { type: 'remove'; id: string }
  | { type: 'toggleAll'; completed: boolean }
  | { type: 'clearCompleted' }
