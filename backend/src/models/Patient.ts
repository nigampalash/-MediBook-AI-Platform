import mongoose, { Schema, Document } from 'mongoose';
import { isConnectedToMongo } from '../config/db';
import { dbMock, IPatient } from '../services/dbMockService';

const PatientSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  medicalHistory: [{ type: String }],
  allergies: [{ type: String }],
  bloodGroup: { type: String, required: true },
  emergencyContact: {
    name: { type: String, required: true },
    relationship: { type: String, required: true },
    phone: { type: String, required: true },
  },
  insuranceProvider: { type: String },
  insurancePolicyNumber: { type: String },
});

const PatientModel = mongoose.models.Patient || mongoose.model<IPatient & Document>('Patient', PatientSchema);

export const Patient = {
  find: async (query: any = {}) => {
    if (isConnectedToMongo) return PatientModel.find(query);
    return dbMock.patients.filter(p => {
      for (const k in query) {
        if (p[k as keyof IPatient] !== query[k]) return false;
      }
      return true;
    });
  },

  findOne: async (query: any) => {
    if (isConnectedToMongo) return PatientModel.findOne(query);
    return dbMock.patients.find(p => {
      for (const k in query) {
        if (p[k as keyof IPatient] !== query[k]) return false;
      }
      return true;
    }) || null;
  },

  findById: async (id: string) => {
    if (isConnectedToMongo) return PatientModel.findById(id);
    return dbMock.patients.find(p => p._id === id || p.userId === id) || null;
  },

  create: async (data: Partial<IPatient>) => {
    if (isConnectedToMongo) return PatientModel.create(data);
    const newPat: IPatient = {
      _id: data._id || `pat-${Math.random().toString(36).substring(2, 11)}`,
      userId: data.userId || '',
      name: data.name || '',
      email: data.email || '',
      medicalHistory: data.medicalHistory || [],
      allergies: data.allergies || [],
      bloodGroup: data.bloodGroup || 'O+',
      emergencyContact: data.emergencyContact || { name: '', relationship: '', phone: '' },
      insuranceProvider: data.insuranceProvider,
      insurancePolicyNumber: data.insurancePolicyNumber,
    };
    dbMock.patients.push(newPat);
    return newPat;
  },

  findByIdAndUpdate: async (id: string, updateData: any) => {
    if (isConnectedToMongo) return PatientModel.findByIdAndUpdate(id, updateData, { new: true });
    const idx = dbMock.patients.findIndex(p => p._id === id || p.userId === id);
    if (idx === -1) return null;
    dbMock.patients[idx] = { ...dbMock.patients[idx], ...updateData };
    return dbMock.patients[idx];
  },
};
