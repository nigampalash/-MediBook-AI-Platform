import { Router } from 'express';
import { getPayments, payInvoice, refundInvoice } from '../controllers/billingController';
import { authenticateJWT } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticateJWT, getPayments);
router.post('/:id/pay', authenticateJWT, payInvoice);
router.post('/:id/refund', authenticateJWT, refundInvoice);

export default router;
