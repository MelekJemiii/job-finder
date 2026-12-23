// Give a registered user the admin role: npm run make-admin -- someone@example.com
import mongoose from 'mongoose';

try {
  process.loadEnvFile('.env.local');
} catch {
  // no .env.local: use the environment as it is
}
const email = process.argv[2]?.toLowerCase();
if (!email || !process.env.MONGODB_URI) {
  console.error('Usage: npm run make-admin -- <email>   (MONGODB_URI must be set)');
  process.exit(1);
}
await mongoose.connect(process.env.MONGODB_URI);
const { matchedCount } = await mongoose.connection.collection('users').updateOne({ email }, { $set: { role: 'admin' } });
console.log(matchedCount ? `${email} is now an admin. Sign in again to use the admin page.` : `No user with the e-mail ${email}`);
await mongoose.disconnect();
