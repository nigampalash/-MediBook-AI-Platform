import { Router, Response } from 'express';
import { Prescription } from '../models/Prescription';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/authMiddleware';

const router = Router();

// Get all prescriptions for the logged-in user
router.get('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  try {
    let filter: any = {};
    if (user.role === 'patient') {
      filter.patientId = user.id;
    } else if (user.role === 'doctor') {
      filter.doctorId = user.id;
    }

    const list = await Prescription.find(filter);
    return res.json(list);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to retrieve prescriptions', error: error.message });
  }
});

// Get single prescription detail
router.get('/:id', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const prescription = await Prescription.findById(id);
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    if (user.role === 'patient' && prescription.patientId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: You can only access your own prescriptions' });
    }

    return res.json(prescription);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to retrieve prescription details', error: error.message });
  }
});

// Create prescription (by doctor)
router.post('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  const { appointmentId, patientId, patientName, medications, notes } = req.body;

  if (!user || user.role !== 'doctor') {
    return res.status(403).json({ message: 'Forbidden: Only doctors can write prescriptions' });
  }

  try {
    const newPrescription = await Prescription.create({
      appointmentId,
      patientId,
      doctorId: user.id,
      doctorName: user.name,
      date: new Date().toISOString().split('T')[0],
      medications,
      notes,
    });

    return res.status(201).json({
      message: 'Prescription created successfully',
      prescription: newPrescription,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to create prescription', error: error.message });
  }
});

export default router;
