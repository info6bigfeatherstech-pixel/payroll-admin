export function errorHandler(error, _request, response, _next) {
  const statusCode = Number.isInteger(error.statusCode) && error.statusCode >= 400 && error.statusCode < 600
    ? error.statusCode
    : 500

  if (statusCode === 500) {
    console.error(error)
  }

  response.status(statusCode).json({
    error: {
      message: statusCode === 500 ? 'Internal server error' : error.message,
    },
  })
}
