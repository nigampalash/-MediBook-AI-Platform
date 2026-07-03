import mongoose, { Schema, Document } from 'mongoose';
import { isConnectedToMongo } from '../config/db';
import { dbMock, IMedicalReport } from '../services/dbMockService';

const MedicalReportSchema = new Schema({
  patientId: { type: String, required: true },
  patientName: { type: String, required: true },
  reportName: { type: String, required: true },
  category: { type: String, enum: ['X-Ray', 'Blood Test', 'MRI', 'CT Scan', 'Prescription', 'Other'], required: true },
  fileUrl: { type: String, required: true },
  uploadDate: { type: String, required: true },
  diagnosis: { type: String, required: true },
  aiSummary: { type: String },
});

const MedicalReportModel = mongoose.models.MedicalReport || mongoose.model<IMedicalReport & Document>('MedicalReport', MedicalReportSchema);

export const MedicalReport = {
  find: async (query: any = {}) => {
    if (isConnectedToMongo) return MedicalReportModel.find(query);
    return dbMock.reports.filter(rep => {
      for (const k in query) {
        if (rep[k as keyof IMedicalReport] !== query[k]) return false;
      }
      return true;
    });
  },

  findById: async (id: string) => {
    if (isConnectedToMongo) return MedicalReportModel.findById(id);
    return dbMock.reports.find(rep => rep._id === id) || null;
  },

  create: async (data: Partial<IMedicalReport>) => {
    if (isConnectedToMongo) return MedicalReportModel.create(data);
    const newRep: IMedicalReport = {
      _id: data._id || `rep-${Math.random().toString(36).substring(2, 11)}`,
      patientId: data.patientId || '',
      patientName: data.patientName || '',
      reportName: data.reportName || '',
      category: data.category || 'Other',
      fileUrl: data.fileUrl || '',
      uploadDate: data.uploadDate || new Date().toISOString().split('T')[0],
      diagnosis: data.diagnosis || '',
      aiSummary: data.aiSummary || '',
    };
    dbMock.reports.push(newRep);
    return newRep;
  },

  findByIdAndUpdate: async (id: string, updateData: any) => {
    if (isConnectedToMongo) return MedicalReportModel.findByIdAndUpdate(id, updateData, { new: true });
    const idx = dbMock.reports.findIndex(rep => rep._id === id);
    if (idx === -1) return null;
    dbMock.reports[idx] = { ...dbMock.reports[idx], ...updateData };
    return dbMock.reports[idx];
  },
};
