import { Router } from 'express';
import { getPatients, getPatientById, updatePatientProfile } from '../controllers/patientController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticateJWT, getPatients);
router.get('/:id', authenticateJWT, getPatientById);
router.put('/profile', authenticateJWT, updatePatientProfile);

export default router;
