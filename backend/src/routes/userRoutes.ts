import { Router } from 'express';
import { getProfile, updateProfile, uploadAvatar } from '../controllers/userController';
import { authenticateToken } from '../middlewares/authMiddleware';
import uploadAvatarMiddleware from '../middlewares/uploadMiddleware';

const router = Router();

router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);
router.get('/profile/:id', getProfile);
router.post('/avatar', authenticateToken, uploadAvatarMiddleware.single('avatar'), uploadAvatar);

export default router;
