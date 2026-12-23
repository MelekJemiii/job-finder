import mongoose, { Schema, type Model } from 'mongoose';
import type { Profile } from '@/types';

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    skills: { type: [String], default: [] },
    experienceLevel: { type: String, enum: ['Junior', 'Mid', 'Senior'], default: 'Junior' },
    preferredLocation: { type: String, default: '' },
    resume: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true }
);

type UserData = Profile & { password: string };
const User = (mongoose.models.User as Model<UserData>) || mongoose.model<UserData>('User', UserSchema as never);
export default User;
