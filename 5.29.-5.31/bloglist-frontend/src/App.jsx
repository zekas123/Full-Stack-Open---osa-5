import { useState, useEffect } from 'react'
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import {
  AppBar,
  Box,
  Button,
  Container,
  Toolbar,
  Typography,
} from '@mui/material'
import Blog from './components/Blog'
import BlogView from './components/BlogView'
import BlogForm from './components/BlogForm'
import blogService from './services/blogs'
import LoginForm from './log_win'
import Message from './components/erors'
import likeBlog from './components/LikeBlog'
import removeBlog from './components/removeBlog'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [message, setMessage] = useState(null)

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

      showMessage(`a new blog '${newBlog.title}' by ${newBlog.author || 'unknown'} added`)
      navigate('/')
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

  return (
    <div>
      <AppBar position="static">
        <Toolbar>
          <Button color="inherit" component={Link} to="/">
            blogs
          </Button>

          {user && (
            <Button color="inherit" component={Link} to="/create">
              create new
            </Button>
          )}

          <Box sx={{ flexGrow: 1 }} />

          {user ? (
            <>
              <Typography sx={{ mr: 2 }}>
                {user.name || user.username} logged in
              </Typography>
              <Button color="inherit" onClick={handleLogout}>
                logout
              </Button>
            </>
          ) : (
            <Button color="inherit" component={Link} to="/login">
              login
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ mt: 3 }}>
        <Message message={message} />

        <Routes>
          <Route path="/" element={
            <Box>
              <Typography variant="h4" component="h2" gutterBottom>
                blogs
              </Typography>

              {blogsByLikes.map(blog => (
                <Blog key={blog.id} blog={blog} />
              ))}
            </Box>
          } />

          <Route path="/blogs/:id" element={
            <BlogView
              blogs={blogs}
              user={user}
              handleLike={handleLike}
              handleDelete={handleDelete}
            />
          } />

          <Route path="/create" element={
            user
              ? <BlogForm createBlog={handleCreateBlog} />
              : <Navigate to="/login" replace />
          } />

          <Route path="/login" element={
            user
              ? <Navigate to="/" replace />
              : <LoginForm setUser={setUser} setMessage={showMessage} />
          } />
        </Routes>
      </Container>
    </div>
  )
}

export default App
