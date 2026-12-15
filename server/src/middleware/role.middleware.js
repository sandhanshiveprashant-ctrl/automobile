import ApiError from '../utils/ApiError.js';

/**
 * Authorize by role — use after `protect`.
 * authorize('admin') / authorize('admin', 'mechanic')
 */
export const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized('Authentication required'));
  if (!roles.includes(req.user.role)) {
    return next(ApiError.forbidden(`Role '${req.user.role}' is not allowed here`));
  }
  return next();
};

export default authorize;
