import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  password: string;
  name: string;
  skills: string[];
  experienceLevel: 'Junior' | 'Mid' | 'Senior';
  preferredLocation: string;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserPlain {
  _id: string;
  email: string;
  password: string;
  name: string;
  skills: string[];
  experienceLevel: 'Junior' | 'Mid' | 'Senior';
  preferredLocation: string;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserPublic {
  _id: string;
  email: string;
  name: string;
  skills: string[];
  experienceLevel: 'Junior' | 'Mid' | 'Senior';
  preferredLocation: string;
  role: 'user' | 'admin';
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    skills: { type: [String], default: [] },
    experienceLevel: { type: String, enum: ['Junior', 'Mid', 'Senior'], default: 'Junior' },
    preferredLocation: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true }
);

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export default User;