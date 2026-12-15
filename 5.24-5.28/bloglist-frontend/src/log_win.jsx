import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function LoginForm({ setUser, setMessage }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    const credentials = { username, password }
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Wrong username or password')
      }

      const userData = await response.json()

      window.localStorage.setItem('loggedBlogAppUser', JSON.stringify(userData))
      setUser(userData)
      setUsername('')
      setPassword('')
      navigate('/') 
    } catch (error) {
      console.error('Login failed:', error)
      if (setMessage) setMessage('Wrong username or password')
    }
  }

  return (
    <form onSubmit={handleLogin}>
      <h2>log in to application</h2>

      <div>
        <label>username </label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>

      <div>
        <label>password </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <button type="submit">login</button>
    </form>
  )
}

export default LoginForm