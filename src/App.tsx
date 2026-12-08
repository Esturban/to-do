import { TodoApp } from './features/todos/components/TodoApp.tsx'

export function App() {
  return (
    <main className="app">
      <h1 className="app__title">To-Do</h1>
      <TodoApp />
    </main>
  )
}
