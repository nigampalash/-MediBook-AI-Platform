import { Router } from 'express';
import { bookAppointment, getAppointments, checkAvailability, updateAppointmentStatus } from '../controllers/appointmentController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.post('/', authenticateJWT, bookAppointment);
router.get('/', authenticateJWT, getAppointments);
router.get('/availability', checkAvailability);
router.put('/:id/status', authenticateJWT, updateAppointmentStatus);

export default router;
