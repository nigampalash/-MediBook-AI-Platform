import { Request, Response } from 'express';
import { Payment } from '../models/Payment';
import { Appointment } from '../models/Appointment';
import { Notification } from '../models/Notification';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const getPayments = async (req: Request, res: Response) => {
  const reqUser = (req as AuthenticatedRequest).user;
  if (!reqUser) return res.status(401).json({ message: 'Unauthorized' });

  try {
    let filter: any = {};
    if (reqUser.role === 'patient') {
      filter.patientId = reqUser.id;
    }

    const list = await Payment.find(filter);
    return res.json(list);
  } catch (error: any) {
    return res.status(500).json({ message: 'Failed to fetch payments', error: error.message });
  }
};

export const payInvoice = async (req: Request, res: Response) => {
  const { id } = req.params;
  const reqUser = (req as AuthenticatedRequest).user;

  if (!reqUser) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    // Update payment record to PAID
    const updatedPayment = await Payment.findByIdAndUpdate(id, {
      status: 'paid',
      paymentId: `ch_${payment.gateway}_${Math.random().toString(36).substring(2, 15)}`,
      date: new Date().toISOString().split('T')[0],
    });

    // Update appointment status to UPCOMING (since paid)
    const appointment = await Appointment.findByIdAndUpdate(payment.appointmentId, {
      status: 'upcoming',
      paymentId: id,
    });

    if (appointment) {
      // Notify Patient & Doctor
      await Notification.create({
        userId: appointment.patientId,
        message: `Payment of $${payment.amount} was processed successfully. Your appointment with ${appointment.doctorName} is confirmed for ${appointment.date} at ${appointment.timeSlot}.`,
        type: 'payment',
      });

      await Notification.create({
        userId: appointment.doctorId,
        message: `Payment confirmed for appointment with ${appointment.patientName} on ${appointment.date} at ${appointment.timeSlot}.`,
        type: 'payment',
      });
    }

    return res.json({
      message: 'Invoice paid successfully',
      payment: updatedPayment,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Payment processing failed', error: error.message });
  }
};

export const refundInvoice = async (req: Request, res: Response) => {
  const { id } = req.params;
  const reqUser = (req as AuthenticatedRequest).user;

  if (!reqUser || reqUser.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden: Only admins can issue refunds' });
  }

  try {
    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    const updatedPayment = await Payment.findByIdAndUpdate(id, { status: 'refunded' });

    // Cancel appointment
    const appointment = await Appointment.findByIdAndUpdate(payment.appointmentId, { status: 'cancelled' });

    if (appointment) {
      await Notification.create({
        userId: appointment.patientId,
        message: `Your payment of $${payment.amount} has been refunded. The appointment on ${appointment.date} has been cancelled.`,
        type: 'payment',
      });
    }

    return res.json({
      message: 'Invoice refunded successfully',
      payment: updatedPayment,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Refund processing failed', error: error.message });
  }
};
