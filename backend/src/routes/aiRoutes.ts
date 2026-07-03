import { Router } from 'express';
import { checkSymptoms, explainPrescription, chatbot } from '../controllers/aiController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.post('/symptom-checker', checkSymptoms);
router.post('/explain-prescription/:id', authenticateJWT, explainPrescription);
router.post('/chatbot', chatbot);

export default router;
