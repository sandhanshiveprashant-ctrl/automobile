import Review from '../models/Review.js';
import Vehicle from '../models/Vehicle.js';
import Service from '../models/Service.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/** GET /api/reviews?targetType=vehicle&targetId=… — ratings for a target. */
export const getReviews = asyncHandler(async (req, res) => {
  const { targetType, targetId } = req.query;
  if (!targetType || !targetId) throw ApiError.badRequest('targetType and targetId are required');

  const filter = { targetType, [targetType]: targetId };
  const reviews = await Review.find(filter)
    .populate('user', 'name avatar')
    .sort('-createdAt');

  const avg = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  return ApiResponse.ok(res, { reviews, average: Number(avg.toFixed(1)), count: reviews.length }, 'Reviews fetched');
});

/** POST /api/reviews — create for a vehicle or service. */
export const createReview = asyncHandler(async (req, res) => {
  const { targetType, targetId, rating, comment } = req.body;

  const Model = targetType === 'vehicle' ? Vehicle : Service;
  const target = await Model.findById(targetId);
  if (!target) throw ApiError.notFound(`${targetType} not found`);

  const review = await Review.create({
    user: req.user._id,
    targetType,
    [targetType]: targetId,
    rating,
    comment,
  });

  return ApiResponse.created(res, { review }, 'Review added');
});

/** PATCH /api/reviews/:id — owner edits their review. */
export const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');
  if (String(review.user) !== String(req.user._id)) throw ApiError.forbidden('Not your review');

  if (req.body.rating !== undefined) review.rating = req.body.rating;
  if (req.body.comment !== undefined) review.comment = req.body.comment;
  await review.save();

  return ApiResponse.ok(res, { review }, 'Review updated');
});

/** DELETE /api/reviews/:id — owner or admin. */
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');

  const isOwner = String(review.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') throw ApiError.forbidden('Not your review');

  await review.deleteOne();
  return ApiResponse.ok(res, null, 'Review deleted');
});
