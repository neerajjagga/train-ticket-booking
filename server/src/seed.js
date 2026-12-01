import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { Train } from './models/Train.js';
import { User } from './models/User.js';

const ADMIN = {
  email: 'admin@railway.com',
  password: 'admin123',
  firstName: 'System',
  lastName: 'Administrator',
  address: 'Railway Headquarters, New Delhi',
  phone: '9999999999'
};

const SEED_TRAINS = [
  {
    trainNo: 10101,
    name: 'Jodhpur Exp',
    fromStation: 'Howrah',
    toStation: 'Jodhpur',
    seatsAvailable: 152,
    fare: 450
  },
  {
    trainNo: 10102,
    name: 'Mumbai Mail',
    fromStation: 'Gaya',
    toStation: 'Mumbai',
    seatsAvailable: 182,
    fare: 650
  },
  {
    trainNo: 10103,
    name: 'Mahabodhi Express',
    fromStation: 'Gaya',
    toStation: 'Delhi',
    seatsAvailable: 73,
    fare: 840
  },
  {
    trainNo: 10104,
    name: 'Janshatabdi Exp',
    fromStation: 'Gaya',
    toStation: 'Patna',
    seatsAvailable: 120,
    fare: 450
  }
];

async function seed() {
  await connectDB(env.mongoUri);
  await Promise.all([User.init(), Train.init()]);

  const passwordHash = await bcrypt.hash(ADMIN.password, 10);

  // Re-running the seed resets the admin password to the documented demo value.
  await User.findOneAndUpdate(
    { email: ADMIN.email },
    {
      $set: {
        firstName: ADMIN.firstName,
        lastName: ADMIN.lastName,
        address: ADMIN.address,
        phone: ADMIN.phone,
        role: 'ADMIN',
        passwordHash
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  console.log(`Admin ready: ${ADMIN.email} / ${ADMIN.password}`);

  for (const train of SEED_TRAINS) {
    // Descriptive fields refresh on re-seed; seatsAvailable is only set on
    // insert so that re-seeding does not restore tickets that were sold.
    await Train.findOneAndUpdate(
      { trainNo: train.trainNo },
      {
        $set: {
          name: train.name,
          fromStation: train.fromStation,
          toStation: train.toStation,
          fare: train.fare
        },
        $setOnInsert: { seatsAvailable: train.seatsAvailable }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log(`Train ready: ${train.trainNo} ${train.name} (${train.fromStation} -> ${train.toStation})`);
  }

  console.log('\nSeed complete.');
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
