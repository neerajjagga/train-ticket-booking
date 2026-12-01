import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

const bookingSchema = new mongoose.Schema(
  {
    pnr: {
      type: String,
      required: true,
      unique: true,
      default: () => randomUUID()
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    train: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Train',
      required: true
    },
    // Snapshotted at booking time so historical tickets stay accurate even if
    // the train is later edited or removed.
    trainNo: { type: Number, required: true },
    trainName: { type: String, required: true },
    fromStation: { type: String, required: true },
    toStation: { type: String, required: true },
    journeyDate: { type: Date, required: true },
    seats: { type: Number, required: true, min: 1 },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['BOOKED', 'CANCELLED'],
      default: 'BOOKED',
      index: true
    },
    refund: { type: Number, default: 0, min: 0 },
    cancelledAt: { type: Date, default: null }
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ train: 1, status: 1, journeyDate: 1 });

export const Booking = mongoose.model('Booking', bookingSchema);
