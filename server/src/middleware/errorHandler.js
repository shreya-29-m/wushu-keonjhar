function resolveStatusCode(err) {
  for (const candidate of [err?.statusCode, err?.status]) {
    if (Number.isInteger(candidate) && candidate >= 400 && candidate < 600) {
      return candidate;
    }
  }
  return 500;
}

function formatValidationError(err) {
  const entries = err?.errors && typeof err.errors === 'object' ? Object.entries(err.errors) : [];
  if (entries.length === 0) return err?.message || 'Validation failed.';
  const parts = entries.map(([field, detail]) => {
    const kind = detail?.kind;
    const max = detail?.properties?.maxlength ?? detail?.properties?.max;
    const min = detail?.properties?.minlength ?? detail?.properties?.min;
    if (kind === 'maxlength' && max !== undefined) return `${field}: must be at most ${max} characters.`;
    if (kind === 'minlength' && min !== undefined) return `${field}: must be at least ${min} characters.`;
    if (kind === 'max' && max !== undefined) return `${field}: must be at most ${max}.`;
    if (kind === 'min' && min !== undefined) return `${field}: must be at least ${min}.`;
    if (kind === 'required') return `${field}: is required.`;
    const msg = String(detail?.message || 'invalid value.').replace(/^Path `[^`]+`\s*/i, '');
    return `${field}: ${msg}`;
  });
  return parts.join(' ');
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
    const path = String(req.originalUrl || req.url || '');
    const limitMsg = path.includes('/media/upload-video')
      ? 'Video file exceeds the 50 MB upload limit.'
      : path.includes('/media/upload-photo')
        ? 'Image payload exceeds the 7 MB upload limit.'
        : 'Request payload exceeds the 100kb limit.';
    return res.status(413).json({
      error: limitMsg,
    });
  }

  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err?.status === 400)) {
    return res.status(400).json({
      error: 'Invalid JSON request body.',
    });
  }

  if (err?.name === 'ValidationError') {
    return res.status(400).json({
      error: formatValidationError(err),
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
