function resolveStatusCode(err) {
  if (Number.isInteger(err?.statusCode) && err.statusCode >= 400) {
    return err.statusCode;
  }
  if (Number.isInteger(err?.status) && err.status >= 400) {
    return err.status;
  }
  return 500;
}

export function notFound(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err?.type === 'entity.too.large' || err?.status === 413 || err?.statusCode === 413) {
    return res.status(413).json({
      error: 'Request payload exceeds the 100kb limit.',
    });
  }

  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err?.status === 400)) {
    return res.status(400).json({
      error: 'Invalid JSON request body.',
    });
  }

  const statusCode = resolveStatusCode(err);
  if (statusCode >= 500) {
    console.error(err);
  }

  return res.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal server error.' : err.message || 'Request failed.',
  });
}
