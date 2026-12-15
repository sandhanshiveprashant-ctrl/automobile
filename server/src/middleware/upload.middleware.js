import multer from 'multer';
import ApiError from '../utils/ApiError.js';

/**
 * Multer for images — memory storage (buffers feed cloudinary.uploadBuffer).
 */
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype?.startsWith('image/')) cb(null, true);
  else cb(ApiError.badRequest('Only image files are allowed'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

/** uploadSingle('image') / uploadMultiple('images', 8) */
export const uploadSingle = (field) => upload.single(field);
export const uploadMultiple = (field, maxCount = 8) => upload.array(field, maxCount);

export default upload;
