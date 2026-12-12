import { Router } from 'express';
import { register, login, me } from '../controllers/authController';
import { authenticateToken } from '../middlewares/authMiddleware';
import { authLimiter } from '../middlewares/rateLimitMiddleware';

const router = Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', authenticateToken, me);

export default router;
