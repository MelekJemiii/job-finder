import mongoose, { Schema, type Model } from 'mongoose';
import { seal, unseal } from '@/lib/crypt';
import { STAGES, type Application as ApplicationData } from '@/types';

/** One card on a person's tracker. The title is copied, so the card survives if the job is deleted. */
const ApplicationSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    jobId: { type: String, default: null },
    title: { type: String, required: true },
    company: { type: String, default: '' },
    url: { type: String, default: '' },
    stage: { type: String, enum: STAGES, default: 'saved' },
    // Private texts are encrypted in the database.
    note: { type: String, default: '', set: seal, get: unseal },
    letter: { type: String, default: '', set: seal, get: unseal },
    description: { type: String, default: '' },
    requiredSkills: { type: [String], default: [] },
    location: { type: String, default: '' },
    point: { type: { _id: false, lat: Number, lng: Number }, default: null },
    interviewAt: { type: String, default: '' },
    answerBy: { type: String, default: '' },
    appliedAt: { type: Date, default: null },
    passed: { type: [String], default: [] },
  },
  { timestamps: true }
);

type Stored = ApplicationData & { userId: string };
const Application = (mongoose.models.Application as Model<Stored>) || mongoose.model<Stored>('Application', ApplicationSchema as never);
export default Application;
