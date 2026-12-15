import { useNavigate, useParams } from 'react-router-dom'
import { Box, Button, Link, Paper, Typography } from '@mui/material'

const BlogView = ({ blogs, user, handleLike, handleDelete }) => {
  const { id } = useParams()
  const navigate = useNavigate()

  const blog = blogs.find(blog => blog.id === id)

  if (!blog) {
    return <Typography sx={{ mt: 2 }}>blog not found</Typography>
  }

  const isOwner = Boolean(user) && blog.user?.username === user.username

  const handleRemove = async () => {
    const removed = await handleDelete(blog)
    if (removed) {
      navigate('/')
    }
  }

  return (
    <Paper className="blogView" sx={{ p: 3, mt: 2 }}>
      <Typography variant="h4" component="h2" gutterBottom>
        {blog.title} {blog.author}
      </Typography>

      <Typography sx={{ mb: 1 }}>
        <Link href={blog.url} target="_blank" rel="noreferrer">
          {blog.url}
        </Link>
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
        <Typography>
          likes {blog.likes}
        </Typography>

        {user && !isOwner && (
          <Button variant="outlined" size="small" onClick={() => handleLike(blog)}>
            like
          </Button>
        )}
      </Box>

      <Typography sx={{ mb: 2 }}>
        added by {blog.user?.name || blog.user?.username}
      </Typography>

      {isOwner && (
        <Button variant="contained" color="error" onClick={handleRemove}>
          remove
        </Button>
      )}
    </Paper>
  )
}

export default BlogView
