import mongoose, { Schema, type Model } from 'mongoose';
import type { Job as JobData } from '@/types';

const JobSchema = new Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    description: { type: String, required: true },
    requiredSkills: { type: [String], default: [] },
    location: { type: String, required: true },
    salary: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'EUR' },
    },
    experienceLevel: { type: String, enum: ['Junior', 'Mid', 'Senior', 'Any'], default: 'Any' },
    isActive: { type: Boolean, default: true },
    url: { type: String, default: '' },
    point: { type: { _id: false, lat: Number, lng: Number }, default: null },
    postedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

type Stored = JobData & { postedBy?: string };
const Job = (mongoose.models.Job as Model<Stored>) || mongoose.model<Stored>('Job', JobSchema as never);
export default Job;
