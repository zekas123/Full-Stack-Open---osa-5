import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

describe('<Blog />', () => {
  const blog = {
    title: 'Testing React components is fun',
    author: 'Matti Luukkainen',
    url: 'https://fullstackopen.com/',
    likes: 42,
    user: {
      username: 'mluukkai',
      name: 'Matti Luukkainen'
    }
  }

  // Задание 5.13
  test('renders title and author, but not url or likes by default', () => {
    render(<Blog blog={blog} />)

    const titleAndAuthor = screen.getByText('Testing React components is fun Matti Luukkainen')
    expect(titleAndAuthor).toBeDefined()

    const url = screen.queryByText('https://fullstackopen.com/')
    expect(url).toBeNull()

    const likes = screen.queryByText('likes 42')
    expect(likes).toBeNull()
  })

  // Задание 5.14
  test('renders url, likes and user when view button is clicked', async () => {
    render(<Blog blog={blog} />)

    const user = userEvent.setup()
    const button = screen.getByText('view')
    await user.click(button)

    expect(screen.getByText('https://fullstackopen.com/')).toBeDefined()
    expect(screen.getByText('likes 42')).toBeDefined()
    expect(screen.getByText('Matti Luukkainen')).toBeDefined()
  })

  // Задание 5.15
  test('clicking the like button twice calls event handler twice', async () => {
    const mockHandler = vi.fn()

    render(<Blog blog={blog} handleLike={mockHandler} />)

    const user = userEvent.setup()
    const viewButton = screen.getByText('view')
    await user.click(viewButton)

    const likeButton = screen.getByText('like')
    await user.click(likeButton)
    await user.click(likeButton)

    expect(mockHandler.mock.calls).toHaveLength(2)
  })
})