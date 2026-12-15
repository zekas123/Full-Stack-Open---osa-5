import { useNavigate, useParams } from 'react-router-dom'

const BlogView = ({ blogs, user, handleLike, handleDelete }) => {
  const { id } = useParams()
  const navigate = useNavigate()

  const blog = blogs.find(blog => blog.id === id)

  if (!blog) {
    return <div>blog not found</div>
  }

  const isOwner = Boolean(user) && blog.user?.username === user.username

  const handleRemove = async () => {
    const removed = await handleDelete(blog)
    if (removed) {
      navigate('/')
    }
  }

  return (
    <div className="blogView">
      <h2>{blog.title} {blog.author}</h2>

      <div>
        <a href={blog.url}>{blog.url}</a>
      </div>

      <div>
        likes {blog.likes}{' '}
        {user && !isOwner && (
          <button onClick={() => handleLike(blog)}>like</button>
        )}
      </div>

      <div>added by {blog.user?.name || blog.user?.username}</div>

      {isOwner && <button onClick={handleRemove}>remove</button>}
    </div>
  )
}

export default BlogView
