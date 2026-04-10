import mongoose, { Schema, Document } from 'mongoose';

export type AttendanceStatus = 'present' | 'absent' | 'pending';

export interface IUser extends Document {
  username: string;
  password: string;
  role: 'admin';
  createdAt: Date;
}

export interface IMember extends Document {
  name: string;
  emoji: string;
  photo?: string; // Base64 encoded image
  createdAt: Date;
}

export interface IAttendanceRecord extends Document {
  date: string; // YYYY-MM-DD
  memberId: string;
  status: AttendanceStatus;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin'], default: 'admin' },
}, {
  timestamps: true,
});

const MemberSchema: Schema = new Schema({
  name: { type: String, required: true },
  emoji: { type: String, required: true },
  photo: { type: String, default: null }, // Base64 encoded image
}, {
  timestamps: true,
});

const AttendanceRecordSchema: Schema = new Schema({
  date: { type: String, required: true },
  memberId: { type: String, required: true },
  status: { type: String, enum: ['present', 'absent', 'pending'], required: true },
}, {
  timestamps: true,
});

// Create indexes for better performance
AttendanceRecordSchema.index({ date: 1, memberId: 1 }, { unique: true });

export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export const Member = mongoose.models.Member || mongoose.model<IMember>('Member', MemberSchema);
export const AttendanceRecord = mongoose.models.AttendanceRecord || mongoose.model<IAttendanceRecord>('AttendanceRecord', AttendanceRecordSchema);