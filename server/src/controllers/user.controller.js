import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/** GET /api/users — admin: list users with pagination + role filter. */
export const getUsers = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.q) filter.name = { $regex: req.query.q, $options: 'i' };

  const [users, total] = await Promise.all([
    User.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);

  return ApiResponse.ok(res, { users, total, page, pages: Math.ceil(total / limit) }, 'Users fetched');
});

/** GET /api/users/:id */
export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  return ApiResponse.ok(res, { user }, 'User fetched');
});

/** PATCH /api/users/me — self profile update. */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { ...(name && { name }), ...(phone && { phone }), ...(avatar && { avatar }) } },
    { new: true, runValidators: true }
  );
  return ApiResponse.ok(res, { user }, 'Profile updated');
});

/** PATCH /api/users/:id/role — admin promotes staff. */
export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true, runValidators: true }
  );
  if (!user) throw ApiError.notFound('User not found');
  return ApiResponse.ok(res, { user }, `Role set to ${user.role}`);
});

/** PATCH /api/users/:id/status — admin enable / disable account. */
export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  if (String(user._id) === String(req.user._id)) {
    throw ApiError.badRequest('You cannot deactivate your own account');
  }
  user.isActive = !user.isActive;
  await user.save();
  return ApiResponse.ok(res, { user }, user.isActive ? 'Account activated' : 'Account deactivated');
});
