export function resolveTrustProxy(rawValue = process.env.TRUST_PROXY) {
  if (rawValue === undefined || rawValue === null) return false;
  if (typeof rawValue === 'boolean') return rawValue;
  if (typeof rawValue === 'number') {
    if (!Number.isInteger(rawValue) || rawValue < 0) {
      throw new Error(`Invalid TRUST_PROXY value "${rawValue}". Expected true, false, or a non-negative integer.`);
    }
    return rawValue;
  }
  const trimmed = String(rawValue).trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (lower === 'false') return false;
  if (lower === 'true') return true;
  if (/^\d+$/.test(trimmed)) {
    return Number.parseInt(trimmed, 10);
  }
  throw new Error(
    `Invalid TRUST_PROXY value "${rawValue}". Expected "true", "false", or a non-negative integer hop count.`,
  );
}

export function isValidMongoUri(uri) {
  const value = String(uri || '').trim();
  return /^mongodb(?:\+srv)?:\/\/\S+$/i.test(value);
}

export function getEnvConfig(env = process.env) {
  const parsedPort = Number.parseInt(String(env?.PORT ?? ''), 10);
  const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 4000;
  return {
    nodeEnv: String(env?.NODE_ENV || 'development').trim(),
    port,
    mongodbUri: String(env?.MONGODB_URI || '').trim(),
    clientUrl: String(env?.CLIENT_URL || '').trim() || undefined,
    trustProxy: resolveTrustProxy(env?.TRUST_PROXY),
    jwtSecret: String(env?.JWT_SECRET ?? ''),
    jwtExpiresIn: String(env?.JWT_EXPIRES_IN || '8h').trim() || '8h',
    platformRecoveryKey: String(env?.PLATFORM_RECOVERY_KEY || '').trim(),
    resendApiKey: String(env?.RESEND_API_KEY || '').trim(),
    resendFromEmail: String(env?.RESEND_FROM_EMAIL || '').trim(),
    cloudinary: {
      cloudName: String(env?.CLOUDINARY_CLOUD_NAME || '').trim(),
      apiKey: String(env?.CLOUDINARY_API_KEY || '').trim(),
      apiSecret: String(env?.CLOUDINARY_API_SECRET || '').trim(),
      uploadFolder: String(env?.CLOUDINARY_UPLOAD_FOLDER || 'kdwa-gallery').trim() || 'kdwa-gallery',
    },
  };
}

export function validateStartupEnv(env = process.env) {
  const config = getEnvConfig(env);
  if (!isValidMongoUri(config.mongodbUri)) {
    throw new Error('MONGODB_URI must be configured as a valid mongodb:// or mongodb+srv:// connection string.');
  }
  if (!config.jwtSecret || config.jwtSecret.trim().length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters.');
  }
  return config;
}
