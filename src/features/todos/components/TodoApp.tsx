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
  } = useTodos()

  const completedCount = todos.length - activeCount

  return (
    <section className="todos">
      <TodoForm onAdd={add} today={today} />

      {todos.length > 0 && (
        <>
          {allTags.length > 0 && (
            <div className="todos__tags" role="group" aria-label="Filter by tag">
              <button type="button" aria-pressed={!tag} onClick={() => setTag(undefined)}>
                All tags
              </button>
              {allTags.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tag === t}
                  onClick={() => setTag(tag === t ? undefined : t)}
                >
                  #{t}
                </button>
              ))}
            </div>
          )}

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
                today={today}
                onToggle={toggle}
                onEdit={edit}
                onRemove={remove}
                onTagClick={setTag}
              />
            ))}
            {visible.length === 0 && <li className="todos__empty">Nothing here. Nice.</li>}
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
