import { Router } from 'express';
import { askQuestion, getProductQuestions, getUnansweredQuestions, answerQuestion, deleteQuestion } from '../controllers/question.controller.js';
import { protect, adminOrEmployee } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/',                    protect, askQuestion);
router.get('/unanswered',           protect, adminOrEmployee, getUnansweredQuestions);
router.get('/product/:productId',   getProductQuestions);
router.put('/:id/answer',           protect, adminOrEmployee, answerQuestion);
router.delete('/:id',               protect, deleteQuestion);

export default router;
