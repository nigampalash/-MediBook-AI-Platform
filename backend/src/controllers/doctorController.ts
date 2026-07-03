import { Request, Response } from 'express';
import { Doctor } from '../models/Doctor';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const getDoctors = async (req: Request, res: Response) => {
  const { specialization } = req.query;

  try {
    const filter: any = {};
    if (specialization) {
      filter.specialization = specialization as string;
    }

    const doctorsList = await Doctor.find(filter);
    return res.json(doctorsList);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch doctors', error: error.message });
  }
};

export const getDoctorById = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    return res.json(doctor);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch doctor details', error: error.message });
  }
};

export const updateDoctorProfile = async (req: Request, res: Response) => {
  const reqUser = (req as AuthenticatedRequest).user;
  const { specialization, qualifications, experience, availability, clinicLocation, consultationFees, onlineStatus } = req.body;

  if (!reqUser || reqUser.role !== 'doctor') {
    return res.status(403).json({ message: 'Forbidden: Only doctors can perform this action' });
  }

  try {
    const doctor = await Doctor.findOne({ userId: reqUser.id });
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor profile not found' });
    }

    const updatedDoctor = await Doctor.findByIdAndUpdate(doctor._id, {
      specialization: specialization || doctor.specialization,
      qualifications: qualifications || doctor.qualifications,
      experience: experience !== undefined ? Number(experience) : doctor.experience,
      availability: availability || doctor.availability,
      clinicLocation: clinicLocation || doctor.clinicLocation,
      consultationFees: consultationFees !== undefined ? Number(consultationFees) : doctor.consultationFees,
      onlineStatus: onlineStatus || doctor.onlineStatus,
    });

    return res.json({ message: 'Doctor profile updated successfully', doctor: updatedDoctor });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update doctor profile', error: error.message });
  }
};
