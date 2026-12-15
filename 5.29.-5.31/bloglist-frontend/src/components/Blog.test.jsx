import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Blog from './Blog'

describe('<Blog />', () => {
  const blog = {
    id: '123',
    title: 'Testing React components is fun',
    author: 'Matti Luukkainen',
    url: 'https://fullstackopen.com/',
    likes: 42
  }

  test('renders title and author as a link to the blog page', () => {
    render(
      <MemoryRouter>
        <Blog blog={blog} />
      </MemoryRouter>
    )

    const link = screen.getByRole('link', {
      name: 'Testing React components is fun Matti Luukkainen'
    })

    expect(link).toBeDefined()
    expect(link.getAttribute('href')).toBe('/blogs/123')
  })
})
