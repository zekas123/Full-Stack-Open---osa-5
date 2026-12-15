import { Link as RouterLink } from 'react-router-dom'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'

const Blog = ({ blog }) => (
  <Paper className="blog" sx={{ p: 2, mb: 1 }}>
    <Link component={RouterLink} to={`/blogs/${blog.id}`} underline="hover">
      {blog.title} {blog.author}
    </Link>
  </Paper>
)

export default Blog
