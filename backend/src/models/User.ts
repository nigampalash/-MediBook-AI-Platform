import mongoose, { Schema, Document } from 'mongoose';
import { isConnectedToMongo } from '../config/db';
import { dbMock, IUser } from '../services/dbMockService';

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['patient', 'doctor', 'hospital', 'admin'], default: 'patient' },
  mfaEnabled: { type: Boolean, default: false },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
});

// Avoid OverwriteModelError in Mongoose
const UserModel = mongoose.models.User || mongoose.model<IUser & Document>('User', UserSchema);

export const User = {
  find: async (query: any = {}) => {
    if (isConnectedToMongo) return UserModel.find(query);
    return dbMock.users.filter(u => {
      for (const k in query) {
        if (u[k as keyof IUser] !== query[k]) return false;
      }
      return true;
    });
  },

  findOne: async (query: any) => {
    if (isConnectedToMongo) return UserModel.findOne(query);
    return dbMock.users.find(u => {
      for (const k in query) {
        if (u[k as keyof IUser] !== query[k]) return false;
      }
      return true;
    }) || null;
  },

  findById: async (id: string) => {
    if (isConnectedToMongo) return UserModel.findById(id);
    return dbMock.users.find(u => u._id === id) || null;
  },

  create: async (data: Partial<IUser>) => {
    if (isConnectedToMongo) return UserModel.create(data);
    const newUser: IUser = {
      _id: data._id || `u-${Math.random().toString(36).substring(2, 11)}`,
      name: data.name || '',
      email: data.email || '',
      passwordHash: data.passwordHash || '',
      role: data.role || 'patient',
      mfaEnabled: data.mfaEnabled || false,
      status: data.status || 'active',
      createdAt: data.createdAt || new Date(),
    };
    dbMock.users.push(newUser);
    return newUser;
  },

  findByIdAndUpdate: async (id: string, updateData: any) => {
    if (isConnectedToMongo) return UserModel.findByIdAndUpdate(id, updateData, { new: true });
    const idx = dbMock.users.findIndex(u => u._id === id);
    if (idx === -1) return null;
    dbMock.users[idx] = { ...dbMock.users[idx], ...updateData };
    return dbMock.users[idx];
  },
};
