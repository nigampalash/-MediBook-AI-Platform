import mongoose, { Schema, Document } from 'mongoose';
import { isConnectedToMongo } from '../config/db';
import { dbMock, IPayment } from '../services/dbMockService';

const PaymentSchema = new Schema({
  appointmentId: { type: String, required: true },
  patientId: { type: String, required: true },
  patientName: { type: String, required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  status: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
  gateway: { type: String, enum: ['stripe', 'razorpay'], required: true },
  paymentId: { type: String, required: true },
  date: { type: String, required: true },
});

const PaymentModel = mongoose.models.Payment || mongoose.model<IPayment & Document>('Payment', PaymentSchema);

export const Payment = {
  find: async (query: any = {}) => {
    if (isConnectedToMongo) return PaymentModel.find(query);
    return dbMock.payments.filter(pay => {
      for (const k in query) {
        if (pay[k as keyof IPayment] !== query[k]) return false;
      }
      return true;
    });
  },

  findById: async (id: string) => {
    if (isConnectedToMongo) return PaymentModel.findById(id);
    return dbMock.payments.find(pay => pay._id === id) || null;
  },

  create: async (data: Partial<IPayment>) => {
    if (isConnectedToMongo) return PaymentModel.create(data);
    const newPay: IPayment = {
      _id: data._id || `pay-${Math.random().toString(36).substring(2, 11)}`,
      appointmentId: data.appointmentId || '',
      patientId: data.patientId || '',
      patientName: data.patientName || '',
      amount: data.amount || 0,
      currency: data.currency || 'USD',
      status: data.status || 'pending',
      gateway: data.gateway || 'stripe',
      paymentId: data.paymentId || `ch_${Math.random().toString(36).substring(2, 15)}`,
      date: data.date || new Date().toISOString().split('T')[0],
    };
    dbMock.payments.push(newPay);
    return newPay;
  },

  findByIdAndUpdate: async (id: string, updateData: any) => {
    if (isConnectedToMongo) return PaymentModel.findByIdAndUpdate(id, updateData, { new: true });
    const idx = dbMock.payments.findIndex(pay => pay._id === id);
    if (idx === -1) return null;
    dbMock.payments[idx] = { ...dbMock.payments[idx], ...updateData };
    return dbMock.payments[idx];
  },
};
