import { Router } from 'express';
import { register, login, getProfile, toggleMfa } from '../controllers/authController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authenticateJWT, getProfile);
router.post('/mfa', authenticateJWT, toggleMfa);

export default router;
