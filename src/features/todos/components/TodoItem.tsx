import { useState, type KeyboardEvent } from 'react'
import type { Todo } from '../types.ts'

interface Props {
  todo: Todo
  onToggle: (id: string) => void
  onEdit: (id: string, title: string) => void
  onRemove: (id: string) => void
}

export function TodoItem({ todo, onToggle, onEdit, onRemove }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.title)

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

  return (
    <li className={`todo-item${todo.completed ? ' todo-item--done' : ''}`}>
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
          <span
            className="todo-item__title"
            onDoubleClick={() => {
              setDraft(todo.title)
              setEditing(true)
            }}
          >
            {todo.title}
          </span>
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
