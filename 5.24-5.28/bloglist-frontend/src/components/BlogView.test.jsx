import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import BlogView from './BlogView'

const blog = {
  id: '123',
  title: 'Testing the blog view',
  author: 'Matti Luukkainen',
  url: 'https://fullstackopen.com/',
  likes: 42,
  user: {
    username: 'mluukkai',
    name: 'Matti Luukkainen'
  }
}

const renderBlogView = (user) => {
  render(
    <MemoryRouter initialEntries={['/blogs/123']}>
      <Routes>
        <Route path="/blogs/:id" element={
          <BlogView
            blogs={[blog]}
            user={user}
            handleLike={vi.fn()}
            handleDelete={vi.fn()}
          />
        } />
      </Routes>
    </MemoryRouter>
  )
}

describe('<BlogView />', () => {
  // Задание 5.27: незарегистрированный видит информацию и лайки, но не кнопки
  test('shows blog information to an unauthenticated user without buttons', () => {
    renderBlogView(null)

    expect(screen.getByText('Testing the blog view Matti Luukkainen')).toBeDefined()
    expect(screen.getByText('https://fullstackopen.com/')).toBeDefined()
    expect(screen.getByText('likes 42')).toBeDefined()

    expect(screen.queryByRole('button', { name: 'like' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  // Задание 5.27: залогиненный не-создатель видит только кнопку like
  test('shows only the like button to a logged in user who is not the creator', () => {
    renderBlogView({ username: 'toinen', name: 'Toinen Käyttäjä' })

    expect(screen.getByText('likes 42')).toBeDefined()
    expect(screen.getByRole('button', { name: 'like' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  // Задание 5.27: создатель видит кнопку удаления
  test('shows the remove button to the creator of the blog', () => {
    renderBlogView({ username: 'mluukkai', name: 'Matti Luukkainen' })

    expect(screen.getByText('likes 42')).toBeDefined()
    expect(screen.getByRole('button', { name: 'remove' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'like' })).toBeNull()
  })
})
