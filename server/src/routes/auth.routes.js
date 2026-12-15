import { Router } from 'express';
import { register, login, googleLogin, logout, getMe } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import validate from '../middleware/validate.middleware.js';
import { registerSchema, loginSchema, googleLoginSchema } from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validate({ body: registerSchema }), register);
router.post('/login', authLimiter, validate({ body: loginSchema }), login);
router.post('/google', authLimiter, validate({ body: googleLoginSchema }), googleLogin);
router.post('/logout', logout);
router.get('/me', protect, getMe);

export default router;
