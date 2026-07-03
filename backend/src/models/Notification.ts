import mongoose, { Schema, Document } from 'mongoose';
import { isConnectedToMongo } from '../config/db';
import { dbMock, INotification } from '../services/dbMockService';

const NotificationSchema = new Schema({
  userId: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['appointment', 'payment', 'medicine', 'system'], default: 'system' },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const NotificationModel = mongoose.models.Notification || mongoose.model<INotification & Document>('Notification', NotificationSchema);

export const Notification = {
  find: async (query: any = {}) => {
    if (isConnectedToMongo) return NotificationModel.find(query).sort({ createdAt: -1 });
    return dbMock.notifications
      .filter(n => {
        for (const k in query) {
          if (n[k as keyof INotification] !== query[k]) return false;
        }
        return true;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  },

  create: async (data: Partial<INotification>) => {
    if (isConnectedToMongo) return NotificationModel.create(data);
    const newNotif: INotification = {
      _id: `notif-${Math.random().toString(36).substring(2, 11)}`,
      userId: data.userId || '',
      message: data.message || '',
      type: data.type || 'system',
      read: false,
      createdAt: new Date(),
    };
    dbMock.notifications.push(newNotif);
    return newNotif;
  },

  findByIdAndUpdate: async (id: string, updateData: any) => {
    if (isConnectedToMongo) return NotificationModel.findByIdAndUpdate(id, updateData, { new: true });
    const idx = dbMock.notifications.findIndex(n => n._id === id);
    if (idx === -1) return null;
    dbMock.notifications[idx] = { ...dbMock.notifications[idx], ...updateData };
    return dbMock.notifications[idx];
  },
};
