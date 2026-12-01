import mongoose from 'mongoose';

const trainSchema = new mongoose.Schema(
  {
    trainNo: {
      type: Number,
      required: [true, 'Train number is required'],
      unique: true,
      min: [1, 'Train number must be positive']
    },
    name: {
      type: String,
      required: [true, 'Train name is required'],
      trim: true
    },
    fromStation: {
      type: String,
      required: [true, 'Origin station is required'],
      trim: true
    },
    toStation: {
      type: String,
      required: [true, 'Destination station is required'],
      trim: true
    },
    seatsAvailable: {
      type: Number,
      required: true,
      min: [0, 'Seats available cannot be negative'],
      default: 0
    },
    fare: {
      type: Number,
      required: [true, 'Fare is required'],
      min: [0, 'Fare cannot be negative']
    }
  },
  { timestamps: true }
);

trainSchema.index({ fromStation: 1, toStation: 1 });

export const Train = mongoose.model('Train', trainSchema);
