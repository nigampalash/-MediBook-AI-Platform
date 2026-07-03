import { Router, Response } from 'express';
import { Notification } from '../models/Notification';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/authMiddleware';

const router = Router();

// Retrieve all notifications for the authenticated user
router.get('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const list = await Notification.find({ userId: user.id });
    return res.json(list);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to retrieve notifications', error: error.message });
  }
});

// Mark a specific notification as read
router.put('/:id/read', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const updated = await Notification.findByIdAndUpdate(id, { read: true });
    return res.json({ message: 'Notification marked as read', notification: updated });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update notification', error: error.message });
  }
});

export default router;
