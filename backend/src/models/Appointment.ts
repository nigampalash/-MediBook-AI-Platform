import mongoose, { Schema, Document } from 'mongoose';
import { isConnectedToMongo } from '../config/db';
import { dbMock, IAppointment } from '../services/dbMockService';

const AppointmentSchema = new Schema({
  patientId: { type: String, required: true },
  patientName: { type: String, required: true },
  doctorId: { type: String, required: true },
  doctorName: { type: String, required: true },
  doctorSpecialty: { type: String, required: true },
  hospitalName: { type: String, required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  timeSlot: { type: String, required: true }, // HH:MM
  status: { type: String, enum: ['pending', 'upcoming', 'completed', 'cancelled'], default: 'pending' },
  consultationType: { type: String, enum: ['in-person', 'video'], required: true },
  notes: { type: String },
  paymentId: { type: String },
  createdAt: { type: Date, default: Date.now },
});

const AppointmentModel = mongoose.models.Appointment || mongoose.model<IAppointment & Document>('Appointment', AppointmentSchema);

export const Appointment = {
  find: async (query: any = {}) => {
    if (isConnectedToMongo) return AppointmentModel.find(query);
    return dbMock.appointments.filter(app => {
      for (const k in query) {
        if (app[k as keyof IAppointment] !== query[k]) return false;
      }
      return true;
    });
  },

  findOne: async (query: any) => {
    if (isConnectedToMongo) return AppointmentModel.findOne(query);
    return dbMock.appointments.find(app => {
      for (const k in query) {
        if (app[k as keyof IAppointment] !== query[k]) return false;
      }
      return true;
    }) || null;
  },

  findById: async (id: string) => {
    if (isConnectedToMongo) return AppointmentModel.findById(id);
    return dbMock.appointments.find(app => app._id === id) || null;
  },

  create: async (data: Partial<IAppointment>) => {
    if (isConnectedToMongo) return AppointmentModel.create(data);
    const newApp: IAppointment = {
      _id: data._id || `app-${Math.random().toString(36).substring(2, 11)}`,
      patientId: data.patientId || '',
      patientName: data.patientName || '',
      doctorId: data.doctorId || '',
      doctorName: data.doctorName || '',
      doctorSpecialty: data.doctorSpecialty || '',
      hospitalName: data.hospitalName || 'MediBook Clinic',
      date: data.date || '',
      timeSlot: data.timeSlot || '',
      status: data.status || 'pending',
      consultationType: data.consultationType || 'in-person',
      notes: data.notes || '',
      paymentId: data.paymentId || '',
      createdAt: new Date(),
    };
    dbMock.appointments.push(newApp);
    return newApp;
  },

  findByIdAndUpdate: async (id: string, updateData: any) => {
    if (isConnectedToMongo) return AppointmentModel.findByIdAndUpdate(id, updateData, { new: true });
    const idx = dbMock.appointments.findIndex(app => app._id === id);
    if (idx === -1) return null;
    dbMock.appointments[idx] = { ...dbMock.appointments[idx], ...updateData };
    return dbMock.appointments[idx];
  },

  findByIdAndDelete: async (id: string) => {
    if (isConnectedToMongo) return AppointmentModel.findByIdAndDelete(id);
    const idx = dbMock.appointments.findIndex(app => app._id === id);
    if (idx === -1) return null;
    const deleted = dbMock.appointments[idx];
    dbMock.appointments.splice(idx, 1);
    return deleted;
  },
};
