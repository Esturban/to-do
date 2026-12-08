import { TodoApp } from './features/todos/components/TodoApp.tsx'

export function App() {
  return (
    <main className="app">
      <h1 className="app__title">Faculty Task Board</h1>
      <p className="app__subtitle">
        Type it like you'd say it. Dates, <code>!high</code> and <code>#tags</code> are understood.
      </p>
      <TodoApp />
    </main>
  )
}
