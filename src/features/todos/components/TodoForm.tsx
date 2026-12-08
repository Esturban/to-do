import { useMemo, useState, type FormEvent } from 'react'
import { formatDue, fromISODate, parseQuickAdd } from '../quickAdd.ts'

interface Props {
  onAdd: (input: string) => void
  today: string
}

export function TodoForm({ onAdd, today }: Props) {
  const [input, setInput] = useState('')
  const parsed = useMemo(() => parseQuickAdd(input, fromISODate(today)), [input, today])
  const understood = Boolean(parsed.due || parsed.priority || parsed.tags.length)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!parsed.title) return
    onAdd(input)
    setInput('')
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <div className="todo-form__row">
        <input
          className="todo-form__input"
          aria-label="New to-do"
          placeholder='Try "Grade CS101 midterms by Friday !high #grading"'
          value={input}
          onChange={(e) => setInput(e.target.value)}
          autoFocus
        />
        <button type="submit">Add</button>
      </div>
      {understood && (
        <p className="todo-form__preview" aria-live="polite" aria-label="Understood as">
          <span className="chip chip--title">{parsed.title || '…'}</span>
          {parsed.due && <span className="chip chip--due">📅 {formatDue(parsed.due, today)}</span>}
          {parsed.priority && (
            <span className={`chip chip--${parsed.priority}`}>
              {parsed.priority === 'high' ? '⚑ High' : '↓ Low'}
            </span>
          )}
          {parsed.tags.map((t) => (
            <span key={t} className="chip chip--tag">
              #{t}
            </span>
          ))}
        </p>
      )}
    </form>
  )
}
