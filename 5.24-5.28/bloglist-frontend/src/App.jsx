import { useState, useEffect, useRef } from 'react'
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import Blog from './components/Blog'
import BlogView from './components/BlogView'
import BlogForm from './components/BlogForm'
import Togglable from './components/Togglable'
import blogService from './services/blogs'
import LoginForm from './log_win'
import Message from './components/erors'
import likeBlog from './components/LikeBlog'
import removeBlog from './components/removeBlog'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [message, setMessage] = useState(null)

  const blogFormRef = useRef()
  const navigate = useNavigate()

  useEffect(() => {
    blogService.getAll()
      .then(initialBlogs => setBlogs(initialBlogs))
      .catch(error => console.error('Ошибка загрузки блогов:', error))
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogAppUser')
    if (!loggedUserJSON) return

    try {
      const parsedUser = JSON.parse(loggedUserJSON)
      setUser(parsedUser)
    } catch (error) {
      console.error('Битые данные пользователя в localStorage:', error)
      window.localStorage.removeItem('loggedBlogAppUser')
    }
  }, [])

  useEffect(() => {
    blogService.setToken(user ? user.token : null)
  }, [user])

  const showMessage = (text) => {
    setMessage(text)
    setTimeout(() => setMessage(null), 5000)
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogAppUser')
    setUser(null)
    navigate('/')
  }

  const handleCreateBlog = async (blogObject) => {
    try {
      const newBlog = await blogService.create(blogObject)
      setBlogs(currentBlogs => currentBlogs.concat(newBlog))

      blogFormRef.current.toggleVisibility()

      showMessage(`a new blog '${newBlog.title}' by ${newBlog.author || 'unknown'} added`)
    } catch (error) {
      console.error('Error creating blog:', error)
      showMessage('Failed to create blog')
    }
  }

  const handleUpdateBlog = (updatedBlog) => {
    setBlogs(currentBlogs => currentBlogs.map(blog =>
      blog.id === updatedBlog.id ? updatedBlog : blog
    ))
  }

  const handleLike = (blog) => likeBlog(blog, handleUpdateBlog)
  const handleDelete = (blog) => removeBlog(blog, setBlogs)

  const blogsByLikes = [...blogs].sort((a, b) => (b.likes || 0) - (a.likes || 0))

  const padding = { padding: 5 }

  return (
    <div>
      <Message message={message} />

      <nav>
        <Link style={padding} to="/">blogs</Link>
        {user
          ? (
            <span>
              
              <button type="button" onClick={handleLogout}>logout</button>
            </span>
          )
          : <Link style={padding} to="/login">login</Link>}
      </nav>

      <Routes>
        <Route path="/" element={
          <div>
            <h2>blogs</h2>

            {user && (
              <Togglable buttonLabel="create new blog" ref={blogFormRef}>
                <BlogForm createBlog={handleCreateBlog} />
              </Togglable>
            )}

            {blogsByLikes.map(blog => (
              <Blog key={blog.id} blog={blog} />
            ))}
          </div>
        } />

        <Route path="/blogs/:id" element={
          <BlogView
            blogs={blogs}
            user={user}
            handleLike={handleLike}
            handleDelete={handleDelete}
          />
        } />

        <Route path="/login" element={
          user
            ? <Navigate to="/" replace />
            : <LoginForm setUser={setUser} setMessage={showMessage} />
        } />
      </Routes>
    </div>
  )
}

export default App