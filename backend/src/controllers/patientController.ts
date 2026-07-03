import { Request, Response } from 'express';
import { Patient } from '../models/Patient';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const getPatients = async (req: Request, res: Response) => {
  const reqUser = (req as AuthenticatedRequest).user;
  if (!reqUser || (reqUser.role !== 'doctor' && reqUser.role !== 'hospital' && reqUser.role !== 'admin')) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  try {
    const list = await Patient.find({});
    return res.json(list);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch patients', error: error.message });
  }
};

export const getPatientById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const reqUser = (req as AuthenticatedRequest).user;

  if (!reqUser) return res.status(401).json({ message: 'Unauthorized' });

  // Patients can only look at their own records, doctors/admins can look at any
  if (reqUser.role === 'patient' && reqUser.id !== id) {
    // Check if this ID belongs to the patient userId
    const currentPatient = await Patient.findOne({ userId: reqUser.id });
    if (!currentPatient || currentPatient._id !== id) {
      return res.status(403).json({ message: 'Forbidden: You can only view your own records' });
    }
  }

  try {
    const patient = await Patient.findById(id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    return res.json(patient);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch patient details', error: error.message });
  }
};

export const updatePatientProfile = async (req: Request, res: Response) => {
  const reqUser = (req as AuthenticatedRequest).user;
  const { medicalHistory, allergies, bloodGroup, emergencyContact, insuranceProvider, insurancePolicyNumber } = req.body;

  if (!reqUser || reqUser.role !== 'patient') {
    return res.status(403).json({ message: 'Forbidden: Only patients can update patient profiles' });
  }

  try {
    const patient = await Patient.findOne({ userId: reqUser.id });
    if (!patient) {
      return res.status(404).json({ message: 'Patient profile not found' });
    }

    const updatedPatient = await Patient.findByIdAndUpdate(patient._id, {
      medicalHistory: medicalHistory || patient.medicalHistory,
      allergies: allergies || patient.allergies,
      bloodGroup: bloodGroup || patient.bloodGroup,
      emergencyContact: emergencyContact || patient.emergencyContact,
      insuranceProvider: insuranceProvider !== undefined ? insuranceProvider : patient.insuranceProvider,
      insurancePolicyNumber: insurancePolicyNumber !== undefined ? insurancePolicyNumber : patient.insurancePolicyNumber,
    });

    return res.json({ message: 'Patient profile updated successfully', patient: updatedPatient });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update patient profile', error: error.message });
  }
};
