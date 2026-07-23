import Question from '../models/Question.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';
import { logActivity } from '../utils/activityLogger.js';

// @POST /api/questions  (logged-in user)
export const askQuestion = asyncHandler(async (req, res) => {
  const { productId, question } = req.body;
  if (!productId || !question?.trim()) {
    return errorResponse(res, 'Product and question text are required', 400);
  }

  const q = await Question.create({ product: productId, user: req.user._id, question: question.trim() });
  const populated = await Question.findById(q._id).populate('user', 'name avatar');

  return successResponse(res, { question: populated }, 'Question submitted', 201);
});

// @GET /api/questions/product/:productId  (public)
export const getProductQuestions = asyncHandler(async (req, res) => {
  const questions = await Question.find({ product: req.params.productId })
    .populate('user', 'name avatar')
    .populate('answeredBy', 'name role')
    .sort({ createdAt: -1 })
    .lean();

  return successResponse(res, { questions });
});

// @GET /api/questions/unanswered  (admin/employee — inbox of pending questions)
export const getUnansweredQuestions = asyncHandler(async (req, res) => {
  const questions = await Question.find({ answer: '' })
    .populate('user', 'name')
    .populate('product', 'name image')
    .sort({ createdAt: -1 })
    .lean();

  return successResponse(res, { questions });
});

// @PUT /api/questions/:id/answer  (admin/employee)
export const answerQuestion = asyncHandler(async (req, res) => {
  const { answer } = req.body;
  if (!answer?.trim()) return errorResponse(res, 'Answer text is required', 400);

  const q = await Question.findById(req.params.id).populate('product', 'name');
  if (!q) return errorResponse(res, 'Question not found', 404);

  q.answer = answer.trim();
  q.answeredBy = req.user._id;
  q.answeredAt = new Date();
  await q.save();

  logActivity(req, 'Answered product question', 'product', {
    details: `Answered a question on "${q.product?.name}"`,
    targetType: 'Product', targetId: q.product?.name,
  });

  const populated = await Question.findById(q._id).populate('user', 'name avatar').populate('answeredBy', 'name role');
  return successResponse(res, { question: populated }, 'Answer posted');
});

// @DELETE /api/questions/:id  (admin, or the user who asked it)
export const deleteQuestion = asyncHandler(async (req, res) => {
  const q = await Question.findById(req.params.id);
  if (!q) return errorResponse(res, 'Question not found', 404);

  const isOwner = q.user.toString() === req.user._id.toString();
  const isStaff = ['admin', 'superadmin'].includes(req.user.role);
  if (!isOwner && !isStaff) return errorResponse(res, 'Not authorized', 403);

  await q.deleteOne();
  return successResponse(res, {}, 'Question deleted');
});
