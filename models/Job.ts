import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IJob extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  company: string;
  description: string;
  requiredSkills: string[];
  location: string;
  salary: { min: number; max: number; currency: string };
  experienceLevel: 'Junior' | 'Mid' | 'Senior' | 'Any';
  isActive: boolean;
  postedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema = new Schema<IJob>(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    description: { type: String, required: true },
    requiredSkills: { type: [String], default: [] },
    location: { type: String, required: true },
    salary: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
    },
    experienceLevel: { type: String, enum: ['Junior', 'Mid', 'Senior', 'Any'], default: 'Any' },
    isActive: { type: Boolean, default: true },
    postedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const Job: Model<IJob> = mongoose.models.Job || mongoose.model<IJob>('Job', JobSchema);

export default Job;