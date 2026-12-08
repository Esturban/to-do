import type { Filter } from '../types.ts'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'week', label: 'This week' },
  { value: 'completed', label: 'Completed' },
]

interface Props {
  value: Filter
  onChange: (filter: Filter) => void
}

export function TodoFilters({ value, onChange }: Props) {
  return (
    <div className="todo-filters" role="group" aria-label="Filter to-dos">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          type="button"
          aria-pressed={value === f.value}
          onClick={() => onChange(f.value)}
        >
          {f.label}
        </button>
      ))}
    </div>
  )
}
