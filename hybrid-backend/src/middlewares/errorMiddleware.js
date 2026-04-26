const { httpError } = require('../utils/httpError');

function notFound(req, res, next) {
  next(httpError(`Route not found: ${req.originalUrl}`, 404));
}

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || 'Something went wrong.',
  });
}

module.exports = {
  notFound,
  errorHandler,
};
