import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';
import env from '../config/env.js';
import { sendWelcomeEmail } from '../services/email.service.js';

const googleClient = env.GOOGLE_CLIENT_ID ? new OAuth2Client(env.GOOGLE_CLIENT_ID) : null;

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

/** POST /api/auth/register — public signup is always a customer. */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const exists = await User.findOne({ email });
  if (exists) throw ApiError.conflict('Email already registered');

  const user = await User.create({ name, email, password, phone, role: 'customer' });
  const token = generateToken(user);
  res.cookie('token', token, cookieOptions);
  sendWelcomeEmail(user).catch(() => {});

  return ApiResponse.created(res, { user, token }, 'Account created');
});

/** POST /api/auth/login */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  if (!user.isActive) throw ApiError.forbidden('Account is deactivated');

  const token = generateToken(user);
  res.cookie('token', token, cookieOptions);
  user.password = undefined;

  return ApiResponse.ok(res, { user, token }, 'Logged in');
});

/** POST /api/auth/google — verify Google ID token and sign in or create customer. */
export const googleLogin = asyncHandler(async (req, res) => {
  if (!googleClient || !env.GOOGLE_CLIENT_ID) {
    throw ApiError.internal('Google Sign-In is not configured on the server');
  }

  const { credential } = req.body;
  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    throw ApiError.unauthorized('Invalid Google token');
  }

  if (!payload?.email || !payload.email_verified) {
    throw ApiError.unauthorized('Google account email is not verified');
  }

  const email = payload.email.toLowerCase();
  let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email }] });

  if (!user) {
    user = await User.create({
      name: payload.name || email.split('@')[0],
      email,
      googleId: payload.sub,
      avatar: payload.picture,
      role: 'customer',
    });
    sendWelcomeEmail(user).catch(() => {});
  } else {
    if (!user.isActive) throw ApiError.forbidden('Account is deactivated');
    let changed = false;
    if (!user.googleId) {
      user.googleId = payload.sub;
      changed = true;
    }
    if (!user.avatar && payload.picture) {
      user.avatar = payload.picture;
      changed = true;
    }
    if (changed) await user.save();
  }

  const token = generateToken(user);
  res.cookie('token', token, cookieOptions);

  return ApiResponse.ok(res, { user, token }, 'Logged in with Google');
});

/** POST /api/auth/logout */
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', { ...cookieOptions, maxAge: 0 });
  return ApiResponse.ok(res, null, 'Logged out');
});

/** GET /api/auth/me */
export const getMe = asyncHandler(async (req, res) =>
  ApiResponse.ok(res, { user: req.user }, 'Current user')
);
