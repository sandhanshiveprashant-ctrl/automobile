import jwt from 'jsonwebtoken';
import env from '../config/env.js';

/**
 * Sign a short auth token carrying the user id + role.
 */
const generateToken = (user) =>
  jwt.sign(
    { id: user._id.toString(), role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

export const verifyToken = (token) => jwt.verify(token, env.JWT_SECRET);

export default generateToken;
