import likeBlog from './LikeBlog'
import removeBlog from './removeBlog'

const ShowInfo = ({ blog, updateBlog, setBlogs, user }) => {
  const isOwner = Boolean(user) && Boolean(blog.user) && (
    blog.user.id === user.id || blog.user.username === user.username
  )

  return (
    <div>
      <p>URL: {blog.url}</p>
      <p>
        Likes: {blog.likes}{' '}
        <button onClick={() => likeBlog(blog, updateBlog)}>
          like
        </button>
      </p>
      <p>Added by: {blog.user?.name || blog.user?.username}</p>
      {isOwner && (
        <button onClick={() => removeBlog(blog, setBlogs)}>remove</button>
      )}
    </div>
  )
}

export default ShowInfo