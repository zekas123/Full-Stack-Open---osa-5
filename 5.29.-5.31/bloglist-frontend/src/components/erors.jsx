import Alert from '@mui/material/Alert'

const Message = ({ message }) => {
  if (message === null) {
    return null
  }

  const isError = message.startsWith('Failed to create blog')
    || message.startsWith('Wrong username or password')

  return (
    <Alert severity={isError ? 'error' : 'success'} sx={{ mt: 2, mb: 2 }}>
      {message}
    </Alert>
  )
}

export default Message
