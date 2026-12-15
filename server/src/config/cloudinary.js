import { v2 as cloudinary } from 'cloudinary';
import env from './env.js';

const PLACEHOLDERS = new Set(['your-cloud-name', 'your-api-key', 'your-api-secret']);
const hasRealValue = (val) => Boolean(val && !PLACEHOLDERS.has(val.trim()));

/** Image / media storage config. */
const isConfigured =
  hasRealValue(env.CLOUDINARY_CLOUD_NAME) &&
  hasRealValue(env.CLOUDINARY_API_KEY) &&
  hasRealValue(env.CLOUDINARY_API_SECRET);

if (isConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const detectImageMime = (buffer) => {
  if (buffer.length >= 4 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return 'image/png';
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (buffer.length >= 4 && buffer.toString('ascii', 0, 4) === 'GIF8') {
    return 'image/gif';
  }
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  return 'image/jpeg';
};

/**
 * Upload an in-memory buffer (from multer memory storage).
 * Uses Cloudinary when real credentials are configured; otherwise falls back to a data URI.
 */
export const uploadBuffer = (buffer, folder = 'vehicle-garage') =>
  new Promise((resolve, reject) => {
    if (!isConfigured) {
      const mime = detectImageMime(buffer);
      resolve(`data:${mime};base64,${buffer.toString('base64')}`);
      return;
    }
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => (error ? reject(error) : resolve(result.secure_url))
    );
    stream.end(buffer);
  });

export { isConfigured as cloudinaryReady };
export default cloudinary;
