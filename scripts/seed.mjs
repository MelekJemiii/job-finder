// Adds the example ads (invented companies) to an empty job board: npm run seed
import { readFileSync } from 'node:fs';
import mongoose from 'mongoose';

try {
  process.loadEnvFile('.env.local');
} catch {
  // no .env.local: use the environment as it is
}
if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI must be set');
  process.exit(1);
}
const jobs = JSON.parse(readFileSync(new URL('../lib/sample-jobs.json', import.meta.url), 'utf8'));
await mongoose.connect(process.env.MONGODB_URI);
const table = mongoose.connection.collection('jobs');
if (await table.countDocuments()) console.log('The board already has jobs, so nothing was added.');
else {
  const now = Date.now();
  await table.insertMany(jobs.map((job, i) => ({ ...job, isActive: true, createdAt: new Date(now - i * 60_000), updatedAt: new Date(now) })));
  console.log(`${jobs.length} example ads added.`);
}
await mongoose.disconnect();
