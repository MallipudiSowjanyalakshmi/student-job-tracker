// Centralized error handling middleware
// Usage: app.use((err, req, res, next) => ...)

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.type === 'entity.parse.failed'
    ? 'Request body must be valid JSON.'
    : err.message || 'Internal Server Error';

  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (statusCode >= 500) {
    console.error(err);
    message = 'Internal Server Error';
  }

  res.status(statusCode).json({ success: false, message });
};
