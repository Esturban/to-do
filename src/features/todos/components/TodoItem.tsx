import { useState, type KeyboardEvent } from 'react'
import { formatDue } from '../quickAdd.ts'
import { isOverdue } from '../todoReducer.ts'
import type { Todo } from '../types.ts'

interface Props {
  todo: Todo
  today: string
  onToggle: (id: string) => void
  onEdit: (id: string, title: string) => void
  onRemove: (id: string) => void
  onTagClick: (tag: string) => void
}

export function TodoItem({ todo, today, onToggle, onEdit, onRemove, onTagClick }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.title)
  const overdue = isOverdue(todo, today)

  function commit() {
    onEdit(todo.id, draft)
    setEditing(false)
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') commit()
    if (e.key === 'Escape') {
      setDraft(todo.title)
      setEditing(false)
    }
  }

  const classes = ['todo-item']
  if (todo.completed) classes.push('todo-item--done')
  if (overdue) classes.push('todo-item--overdue')
  if (todo.priority === 'high') classes.push('todo-item--high')

  return (
    <li className={classes.join(' ')}>
      {editing ? (
        <input
          className="todo-item__edit"
          aria-label={`Edit ${todo.title}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          autoFocus
        />
      ) : (
        <>
          <input
            type="checkbox"
            aria-label={`Complete ${todo.title}`}
            checked={todo.completed}
            onChange={() => onToggle(todo.id)}
          />
          <div className="todo-item__body">
            <span
              className="todo-item__title"
              onDoubleClick={() => {
                setDraft(todo.title)
                setEditing(true)
              }}
            >
              {todo.title}
            </span>
            {(todo.due || todo.priority || todo.tags?.length) && (
              <span className="todo-item__meta">
                {todo.priority === 'high' && <span className="chip chip--high">⚑ High</span>}
                {todo.priority === 'low' && <span className="chip chip--low">↓ Low</span>}
                {todo.due && (
                  <span className={`chip chip--due${overdue ? ' chip--overdue' : ''}`}>
                    {overdue ? '⚠ Overdue · ' : '📅 '}
                    {formatDue(todo.due, today)}
                  </span>
                )}
                {todo.tags?.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className="chip chip--tag"
                    aria-label={`Show #${t}`}
                    onClick={() => onTagClick(t)}
                  >
                    #{t}
                  </button>
                ))}
              </span>
            )}
          </div>
          <button
            type="button"
            className="todo-item__remove"
            aria-label={`Delete ${todo.title}`}
            onClick={() => onRemove(todo.id)}
          >
            ×
          </button>
        </>
      )}
    </li>
  )
}
