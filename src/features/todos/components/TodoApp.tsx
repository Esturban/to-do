import { useTodos } from '../useTodos.ts'
import { TodoFilters } from './TodoFilters.tsx'
import { TodoForm } from './TodoForm.tsx'
import { TodoItem } from './TodoItem.tsx'

export function TodoApp() {
  const {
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
  } = useTodos()

  const completedCount = todos.length - activeCount

  return (
    <section className="todos">
      <TodoForm onAdd={add} />

      {todos.length > 0 && (
        <>
          <label className="todos__toggle-all">
            <input
              type="checkbox"
              checked={activeCount === 0}
              onChange={(e) => toggleAll(e.target.checked)}
            />
            Mark all as complete
          </label>

          <ul className="todos__list" aria-label="To-do items">
            {visible.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggle}
                onEdit={edit}
                onRemove={remove}
              />
            ))}
          </ul>

          <footer className="todos__footer">
            <span aria-live="polite">
              {activeCount} {activeCount === 1 ? 'item' : 'items'} left
            </span>
            <TodoFilters value={filter} onChange={setFilter} />
            {completedCount > 0 && (
              <button type="button" onClick={clearCompleted}>
                Clear completed
              </button>
            )}
          </footer>
        </>
      )}
    </section>
  )
}
