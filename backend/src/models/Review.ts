import mongoose, { Schema, Document } from 'mongoose';
import { isConnectedToMongo } from '../config/db';
import { dbMock, IReview } from '../services/dbMockService';

const ReviewSchema = new Schema({
  doctorId: { type: String, required: true },
  patientId: { type: String, required: true },
  patientName: { type: String, required: true },
  rating: { type: Number, required: true },
  comment: { type: String, required: true },
  date: { type: String, required: true },
});

const ReviewModel = mongoose.models.Review || mongoose.model<IReview & Document>('Review', ReviewSchema);

export const Review = {
  find: async (query: any = {}) => {
    if (isConnectedToMongo) return ReviewModel.find(query);
    return dbMock.reviews.filter(r => {
      for (const k in query) {
        if (r[k as keyof IReview] !== query[k]) return false;
      }
      return true;
    });
  },

  create: async (data: Partial<IReview>) => {
    if (isConnectedToMongo) return ReviewModel.create(data);
    const newRev: IReview = {
      _id: `rev-${Math.random().toString(36).substring(2, 11)}`,
      doctorId: data.doctorId || '',
      patientId: data.patientId || '',
      patientName: data.patientName || '',
      rating: data.rating || 5,
      comment: data.comment || '',
      date: data.date || new Date().toISOString().split('T')[0],
    };
    dbMock.reviews.push(newRev);
    return newRev;
  },
};
