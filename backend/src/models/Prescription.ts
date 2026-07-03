import mongoose, { Schema, Document } from 'mongoose';
import { isConnectedToMongo } from '../config/db';
import { dbMock, IPrescription } from '../services/dbMockService';

const PrescriptionSchema = new Schema({
  appointmentId: { type: String, required: true },
  patientId: { type: String, required: true },
  doctorId: { type: String, required: true },
  doctorName: { type: String, required: true },
  date: { type: String, required: true },
  medications: [
    {
      name: { type: String, required: true },
      dosage: { type: String, required: true },
      frequency: { type: String, required: true },
      duration: { type: String, required: true },
    },
  ],
  notes: { type: String },
  aiExplanation: { type: String },
});

const PrescriptionModel = mongoose.models.Prescription || mongoose.model<IPrescription & Document>('Prescription', PrescriptionSchema);

export const Prescription = {
  find: async (query: any = {}) => {
    if (isConnectedToMongo) return PrescriptionModel.find(query);
    return dbMock.prescriptions.filter(presc => {
      for (const k in query) {
        if (presc[k as keyof IPrescription] !== query[k]) return false;
      }
      return true;
    });
  },

  findById: async (id: string) => {
    if (isConnectedToMongo) return PrescriptionModel.findById(id);
    return dbMock.prescriptions.find(presc => presc._id === id) || null;
  },

  create: async (data: Partial<IPrescription>) => {
    if (isConnectedToMongo) return PrescriptionModel.create(data);
    const newPresc: IPrescription = {
      _id: data._id || `presc-${Math.random().toString(36).substring(2, 11)}`,
      appointmentId: data.appointmentId || '',
      patientId: data.patientId || '',
      doctorId: data.doctorId || '',
      doctorName: data.doctorName || '',
      date: data.date || new Date().toISOString().split('T')[0],
      medications: data.medications || [],
      notes: data.notes || '',
      aiExplanation: data.aiExplanation || '',
    };
    dbMock.prescriptions.push(newPresc);
    return newPresc;
  },

  findByIdAndUpdate: async (id: string, updateData: any) => {
    if (isConnectedToMongo) return PrescriptionModel.findByIdAndUpdate(id, updateData, { new: true });
    const idx = dbMock.prescriptions.findIndex(presc => presc._id === id);
    if (idx === -1) return null;
    dbMock.prescriptions[idx] = { ...dbMock.prescriptions[idx], ...updateData };
    return dbMock.prescriptions[idx];
  },
};
