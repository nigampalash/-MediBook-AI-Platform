import mongoose, { Schema, Document } from 'mongoose';
import { isConnectedToMongo } from '../config/db';
import { dbMock, IDoctor } from '../services/dbMockService';

const DoctorSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  specialization: { type: String, required: true },
  qualifications: [{ type: String }],
  experience: { type: Number, required: true },
  availability: {
    days: [{ type: String }],
    slots: [{ type: String }],
  },
  clinicLocation: { type: String, required: true },
  consultationFees: { type: Number, required: true },
  onlineStatus: { type: String, enum: ['online', 'offline'], default: 'online' },
  rating: { type: Number, default: 5.0 },
  reviewsCount: { type: Number, default: 0 },
});

const DoctorModel = mongoose.models.Doctor || mongoose.model<IDoctor & Document>('Doctor', DoctorSchema);

export const Doctor = {
  find: async (query: any = {}) => {
    if (isConnectedToMongo) return DoctorModel.find(query);
    return dbMock.doctors.filter(d => {
      for (const k in query) {
        if (k === 'specialization' && query[k]) {
          // Case insensitive match for search filters
          if (!d.specialization.toLowerCase().includes(query[k].toLowerCase())) return false;
        } else if (d[k as keyof IDoctor] !== query[k]) {
          return false;
        }
      }
      return true;
    });
  },

  findOne: async (query: any) => {
    if (isConnectedToMongo) return DoctorModel.findOne(query);
    return dbMock.doctors.find(d => {
      for (const k in query) {
        if (d[k as keyof IDoctor] !== query[k]) return false;
      }
      return true;
    }) || null;
  },

  findById: async (id: string) => {
    if (isConnectedToMongo) return DoctorModel.findById(id);
    return dbMock.doctors.find(d => d._id === id || d.userId === id) || null;
  },

  create: async (data: Partial<IDoctor>) => {
    if (isConnectedToMongo) return DoctorModel.create(data);
    const newDoc: IDoctor = {
      _id: data._id || `doc-${Math.random().toString(36).substring(2, 11)}`,
      userId: data.userId || '',
      name: data.name || '',
      email: data.email || '',
      specialization: data.specialization || 'General',
      qualifications: data.qualifications || [],
      experience: data.experience || 1,
      availability: data.availability || { days: [], slots: [] },
      clinicLocation: data.clinicLocation || '',
      consultationFees: data.consultationFees || 50,
      onlineStatus: data.onlineStatus || 'online',
      rating: data.rating || 5.0,
      reviewsCount: data.reviewsCount || 0,
    };
    dbMock.doctors.push(newDoc);
    return newDoc;
  },

  findByIdAndUpdate: async (id: string, updateData: any) => {
    if (isConnectedToMongo) return DoctorModel.findByIdAndUpdate(id, updateData, { new: true });
    const idx = dbMock.doctors.findIndex(d => d._id === id || d.userId === id);
    if (idx === -1) return null;
    dbMock.doctors[idx] = { ...dbMock.doctors[idx], ...updateData };
    return dbMock.doctors[idx];
  },
};
