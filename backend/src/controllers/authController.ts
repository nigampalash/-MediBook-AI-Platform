import { Request, Response } from 'express';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { Patient } from '../models/Patient';
import { Doctor } from '../models/Doctor';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

const JWT_SECRET = process.env.JWT_SECRET || 'medibookai-super-secret-key';
const JWT_EXPIRES_IN = '7d';

export const register = async (req: Request, res: Response) => {
  const { name, email, password, role, ...extra } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email,
      passwordHash,
      role: role || 'patient',
      status: 'active',
    });

    if (role === 'patient') {
      await Patient.create({
        userId: newUser._id,
        name: newUser.name,
        email: newUser.email,
        bloodGroup: extra.bloodGroup || 'O+',
        allergies: extra.allergies || [],
        medicalHistory: extra.medicalHistory || [],
        emergencyContact: extra.emergencyContact || { name: 'Emergency', relationship: 'Other', phone: '911' },
      });
    } else if (role === 'doctor') {
      await Doctor.create({
        userId: newUser._id,
        name: newUser.name,
        email: newUser.email,
        specialization: extra.specialization || 'General Physician',
        qualifications: extra.qualifications || ['MBBS'],
        experience: extra.experience || 1,
        availability: extra.availability || {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          slots: ['09:00', '10:00', '11:00', '14:00', '15:00'],
        },
        clinicLocation: extra.clinicLocation || 'MediBook Clinic',
        consultationFees: extra.consultationFees || 50,
        onlineStatus: 'online',
      });
    }

    const token = jwt.sign({ id: newUser._id, email: newUser.email, role: newUser.role }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    return res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        mfaEnabled: user.mfaEnabled,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

export const getProfile = async (req: Request, res: Response) => {
  const reqUser = (req as AuthenticatedRequest).user;
  if (!reqUser) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const user = await User.findById(reqUser.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let details = {};
    if (user.role === 'patient') {
      details = await Patient.findOne({ userId: user._id }) || {};
    } else if (user.role === 'doctor') {
      details = await Doctor.findOne({ userId: user._id }) || {};
    }

    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        mfaEnabled: user.mfaEnabled,
        status: user.status,
      },
      details,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to retrieve profile', error: error.message });
  }
};

export const toggleMfa = async (req: Request, res: Response) => {
  const reqUser = (req as AuthenticatedRequest).user;
  const { enabled } = req.body;

  if (!reqUser) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const user = await User.findByIdAndUpdate(reqUser.id, { mfaEnabled: !!enabled });
    return res.json({ message: `MFA has been ${!!enabled ? 'enabled' : 'disabled'}`, mfaEnabled: !!enabled });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update MFA settings', error: error.message });
  }
};
