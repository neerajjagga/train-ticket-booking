import { Train } from '../models/Train.js';
import { Booking } from '../models/Booking.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { todayUTC } from '../utils/date.js';

function parseTrainNo(value) {
  const trainNo = Number(value);
  if (!Number.isInteger(trainNo) || trainNo <= 0) {
    throw new ApiError(400, 'Invalid train number');
  }
  return trainNo;
}

export const listTrains = asyncHandler(async (req, res) => {
  const q = (req.validatedQuery?.q ?? '').trim();

  let filter = {};
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter = {
      $or: [
        { name: rx },
        { fromStation: rx },
        { toStation: rx },
        {
          $expr: {
            $regexMatch: {
              input: { $toString: '$trainNo' },
              regex: escapeRegex(q),
              options: 'i'
            }
          }
        }
      ]
    };
  }

  const trains = await Train.find(filter).sort({ trainNo: 1 }).lean();
  res.json({ count: trains.length, trains });
});

export const searchTrains = asyncHandler(async (req, res) => {
  const { from, to } = req.validatedQuery;
  const fromRx = new RegExp(`^${escapeRegex(from)}$`, 'i');
  const toRx = new RegExp(`^${escapeRegex(to)}$`, 'i');

  const trains = await Train.find({ fromStation: fromRx, toStation: toRx })
    .sort({ trainNo: 1 })
    .lean();

  res.json({ count: trains.length, from, to, trains });
});

export const getAvailability = asyncHandler(async (req, res) => {
  const trainNo = parseTrainNo(req.params.trainNo);
  const train = await Train.findOne({ trainNo }).lean();
  if (!train) throw new ApiError(404, `Train ${trainNo} not found`);

  res.json({
    trainNo: train.trainNo,
    name: train.name,
    fromStation: train.fromStation,
    toStation: train.toStation,
    seatsAvailable: train.seatsAvailable,
    fare: train.fare
  });
});

export const createTrain = asyncHandler(async (req, res) => {
  const existing = await Train.findOne({ trainNo: req.body.trainNo });
  if (existing) throw new ApiError(409, `Train number ${req.body.trainNo} already exists`);

  const train = await Train.create(req.body);
  res.status(201).json({ message: 'Train added successfully', train });
});

export const updateTrain = asyncHandler(async (req, res) => {
  const trainNo = parseTrainNo(req.params.trainNo);
  const { trainNo: bodyTrainNo, ...updates } = req.body;

  if (bodyTrainNo !== undefined && bodyTrainNo !== trainNo) {
    throw new ApiError(400, 'Train number cannot be changed');
  }
  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'Provide at least one field to update');
  }

  const existing = await Train.findOne({ trainNo });
  if (!existing) throw new ApiError(404, `Train ${trainNo} not found`);

  // Validate the merged route, not just the submitted fields: a partial update
  // of only one station must not make origin and destination the same.
  const nextFrom = updates.fromStation ?? existing.fromStation;
  const nextTo = updates.toStation ?? existing.toStation;
  if (nextFrom.trim().toLowerCase() === nextTo.trim().toLowerCase()) {
    throw new ApiError(400, 'Origin and destination stations must be different');
  }

  const train = await Train.findOneAndUpdate({ trainNo }, updates, {
    new: true,
    runValidators: true
  });
  if (!train) throw new ApiError(404, `Train ${trainNo} not found`);

  res.json({ message: 'Train updated successfully', train });
});

export const deleteTrain = asyncHandler(async (req, res) => {
  const trainNo = parseTrainNo(req.params.trainNo);
  const train = await Train.findOne({ trainNo });
  if (!train) throw new ApiError(404, `Train ${trainNo} not found`);

  const hasUpcomingBookings = await Booking.exists({
    train: train._id,
    status: 'BOOKED',
    journeyDate: { $gte: todayUTC() }
  });

  if (hasUpcomingBookings) {
    throw new ApiError(
      409,
      `Cannot delete train ${trainNo}: it has upcoming booked tickets. Cancel those bookings first.`
    );
  }

  await Train.deleteOne({ _id: train._id });
  res.json({ message: `Train ${trainNo} deleted successfully` });
});
