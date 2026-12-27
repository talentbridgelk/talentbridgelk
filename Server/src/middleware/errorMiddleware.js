export function notFound(req, res, _next) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500)
  const payload = {
    message: err.message || 'Internal server error',
  }

  if (process.env.NODE_ENV !== 'production' && err.stack) {
    payload.stack = err.stack
  }

  res.status(statusCode).json(payload)
}
