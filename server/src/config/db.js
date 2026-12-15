import mongoose from 'mongoose';

export function normalizeMongoUri(uri) {
  const trimmed = String(uri || '').trim();
  if (!trimmed) {
    return '';
  }
  return trimmed.replace(/^(mongodb(?:\+srv)?:\/\/[^/?#]+)\/+([^?#]*)/i, (_, prefix, dbPart) => {
    const cleanDb = dbPart.replace(/^\/+/, '');
    return cleanDb ? `${prefix}/${cleanDb}` : `${prefix}/`;
  });
}

export async function connectDB(uri) {
  const normalizedUri = normalizeMongoUri(uri);
  if (!normalizedUri) {
    throw new Error('MONGODB_URI is missing. Check server/.env');
  }
  await mongoose.connect(normalizedUri);
  console.log(`Database connected: ${mongoose.connection.name}`);
}
