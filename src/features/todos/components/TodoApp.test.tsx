import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { STORAGE_KEY } from '../storage.ts'
import { TodoApp } from './TodoApp.tsx'

async function addTodo(title: string) {
  await userEvent.type(screen.getByLabelText('New to-do'), `${title}{Enter}`)
}

describe('TodoApp', () => {
  it('adds, completes and filters todos', async () => {
    render(<TodoApp />)
    await addTodo('Write tests')
    await addTodo('Ship it')

    expect(screen.getByText('2 items left')).toBeInTheDocument()

    await userEvent.click(screen.getByLabelText('Complete Write tests'))
    expect(screen.getByText('1 item left')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Active' }))
    expect(screen.queryByText('Write tests')).not.toBeInTheDocument()
    expect(screen.getByText('Ship it')).toBeInTheDocument()
  })

  it('edits a todo on double-click', async () => {
    render(<TodoApp />)
    await addTodo('Draft')
    await userEvent.dblClick(screen.getByText('Draft'))
    const input = screen.getByLabelText('Edit Draft')
    await userEvent.clear(input)
    await userEvent.type(input, 'Final{Enter}')
    expect(screen.getByText('Final')).toBeInTheDocument()
  })

  it('deletes a todo and persists to localStorage', async () => {
    render(<TodoApp />)
    await addTodo('Keep')
    await addTodo('Remove')
    await userEvent.click(screen.getByLabelText('Delete Remove'))

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as { title: string }[]
    expect(stored.map((t) => t.title)).toEqual(['Keep'])
  })

  it('understands plain English and filters by tag', async () => {
    render(<TodoApp />)
    await userEvent.type(
      screen.getByLabelText('New to-do'),
      'Grade midterms tomorrow !high #grading',
    )
    expect(screen.getByLabelText('Understood as')).toHaveTextContent('Tomorrow')
    await userEvent.keyboard('{Enter}')
    await addTodo('Book room #admin')

    expect(screen.getByText('Grade midterms')).toBeInTheDocument()
    expect(screen.getAllByText('⚑ High')).toHaveLength(1)

    await userEvent.click(screen.getByLabelText('Show #grading'))
    expect(screen.queryByText('Book room')).not.toBeInTheDocument()
    expect(screen.getByText('Grade midterms')).toBeInTheDocument()
  })
})
