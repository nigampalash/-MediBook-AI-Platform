import { Request, Response } from 'express';
import { Appointment } from '../models/Appointment';
import { Doctor } from '../models/Doctor';
import { Patient } from '../models/Patient';
import { Notification } from '../models/Notification';
import { Payment } from '../models/Payment';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const bookAppointment = async (req: Request, res: Response) => {
  const reqUser = (req as AuthenticatedRequest).user;
  const { doctorUserId, date, timeSlot, consultationType, notes } = req.body;

  if (!reqUser || reqUser.role !== 'patient') {
    return res.status(403).json({ message: 'Forbidden: Only patients can book appointments' });
  }

  try {
    // 1. Fetch Doctor details
    const doctor = await Doctor.findOne({ userId: doctorUserId });
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor profile not found' });
    }

    // 2. Fetch Patient details
    const patient = await Patient.findOne({ userId: reqUser.id });
    if (!patient) {
      return res.status(404).json({ message: 'Patient profile not found' });
    }

    // 3. Check if slot is already booked for this doctor on this date
    const existing = await Appointment.findOne({
      doctorId: doctor.userId,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existing) {
      return res.status(400).json({ message: 'This time slot is already booked. Please choose another one.' });
    }

    // 4. Create the appointment
    const newAppointment = await Appointment.create({
      patientId: patient.userId,
      patientName: patient.name,
      doctorId: doctor.userId,
      doctorName: doctor.name,
      doctorSpecialty: doctor.specialization,
      hospitalName: doctor.clinicLocation,
      date,
      timeSlot,
      status: 'pending',
      consultationType: consultationType || 'in-person',
      notes: notes || '',
    });

    // 5. Create a payment record (marked pending initially)
    const payment = await Payment.create({
      appointmentId: newAppointment._id,
      patientId: patient.userId,
      patientName: patient.name,
      amount: doctor.consultationFees,
      currency: 'USD',
      status: 'pending',
      gateway: 'stripe',
      paymentId: `ch_stripe_${Math.random().toString(36).substring(2, 12)}`,
      date,
    });

    await Appointment.findByIdAndUpdate(newAppointment._id, { paymentId: payment._id });

    // 6. Notify Patient and Doctor
    await Notification.create({
      userId: patient.userId,
      message: `Your booking request with ${doctor.name} for ${date} at ${timeSlot} is pending payment.`,
      type: 'appointment',
    });

    await Notification.create({
      userId: doctor.userId,
      message: `New pending booking request from ${patient.name} for ${date} at ${timeSlot}.`,
      type: 'appointment',
    });

    return res.status(201).json({
      message: 'Appointment requested successfully',
      appointment: newAppointment,
      payment,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to book appointment', error: error.message });
  }
};

export const getAppointments = async (req: Request, res: Response) => {
  const reqUser = (req as AuthenticatedRequest).user;
  if (!reqUser) return res.status(401).json({ message: 'Unauthorized' });

  try {
    let filter: any = {};
    if (reqUser.role === 'patient') {
      filter.patientId = reqUser.id;
    } else if (reqUser.role === 'doctor') {
      filter.doctorId = reqUser.id;
    }

    const list = await Appointment.find(filter);
    return res.json(list);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch appointments', error: error.message });
  }
};

export const checkAvailability = async (req: Request, res: Response) => {
  const { doctorUserId, date } = req.query;

  if (!doctorUserId || !date) {
    return res.status(400).json({ message: 'Doctor ID and Date are required' });
  }

  try {
    const doctor = await Doctor.findOne({ userId: doctorUserId as string });
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Get all appointments already booked for this doctor on this day
    const appointments = await Appointment.find({
      doctorId: doctor.userId,
      date: date as string,
      status: { $ne: 'cancelled' },
    });

    const bookedSlots = appointments.map((app: any) => app.timeSlot);
    const allSlots = doctor.availability.slots;

    // Filter available slots
    const availableSlots = allSlots.filter((slot: any) => !bookedSlots.includes(slot));

    return res.json({
      allSlots,
      bookedSlots,
      availableSlots,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to check availability', error: error.message });
  }
};

export const updateAppointmentStatus = async (req: Request, res: Response) => {
  const reqUser = (req as AuthenticatedRequest).user;
  const { id } = req.params;
  const { status } = req.body;

  if (!reqUser) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Doctors/admins/hospital staff can update status. Patients can only cancel.
    if (reqUser.role === 'patient') {
      if (status !== 'cancelled') {
        return res.status(403).json({ message: 'Forbidden: Patients can only cancel appointments' });
      }
      if (appointment.patientId !== reqUser.id) {
        return res.status(403).json({ message: 'Forbidden: You cannot modify other patients appointments' });
      }
    }

    const updated = await Appointment.findByIdAndUpdate(id, { status });

    // Send notifications on status change
    const targetUserId = reqUser.role === 'patient' ? appointment.doctorId : appointment.patientId;
    const actorName = reqUser.name;

    await Notification.create({
      userId: targetUserId,
      message: `Appointment on ${appointment.date} at ${appointment.timeSlot} has been marked as ${status} by ${actorName}.`,
      type: 'appointment',
    });

    return res.json({ message: `Appointment status updated to ${status}`, appointment: updated });
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to update appointment status', error: error.message });
  }
};
