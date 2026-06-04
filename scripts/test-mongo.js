// Quick MongoDB connectivity tester.
// Usage: `node scripts/test-mongo.js` from the project root.

const dotenv = require('dotenv');
dotenv.config({ path: './.env.local' });

const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is not set in .env.local');
  process.exit(1);
}

(async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(uri, { dbName: 'multicontent' });
    console.log('Connected to MongoDB successfully');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('MongoDB connection failed:');
    console.error(err);
    process.exit(1);
  }
})();
