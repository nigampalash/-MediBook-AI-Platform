import { Router } from 'express';
import { getDoctors, getDoctorById, updateDoctorProfile } from '../controllers/doctorController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.put('/profile', authenticateJWT, updateDoctorProfile);

export default router;
