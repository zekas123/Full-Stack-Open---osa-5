import { useState } from 'react'
import { Box, Button, TextField, Typography } from '@mui/material'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    await createBlog({ title, author, url })

    setTitle('')
    setAuthor('')
    setUrl('')
  }

  return (
    <Box sx={{ maxWidth: 500, mx: 'auto' }}>
      <Typography variant="h4" component="h2" gutterBottom>
        create new
      </Typography>

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <TextField
          label="title"
          value={title}
          onChange={({ target }) => setTitle(target.value)}
          placeholder="write title here"
          required
        />

        <TextField
          label="author"
          value={author}
          onChange={({ target }) => setAuthor(target.value)}
          placeholder="write author here"
        />

        <TextField
          label="url"
          value={url}
          onChange={({ target }) => setUrl(target.value)}
          placeholder="write url here"
          required
        />

        <Button type="submit" variant="contained">
          create
        </Button>
      </Box>
    </Box>
  )
}

export default BlogForm
