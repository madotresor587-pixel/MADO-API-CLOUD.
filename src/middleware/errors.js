export function notFound(req, res) {
  res.status(404).json({
    success: false,
    error: 'ENDPOINT_NOT_FOUND',
    path: req.originalUrl
  });
}

export function errorHandler(err, req, res, next) {
  console.error(err);

  res.status(err.status || 500).json({
    success: false,
    error: 'INTERNAL_SERVER_ERROR',
    message: 'Une erreur est survenue sur le serveur.'
  });
}
