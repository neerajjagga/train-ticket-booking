import { Booking } from '../models/Booking.js';
import { Train } from '../models/Train.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { daysBetween, round2, toUTCDateOnly, todayUTC } from '../utils/date.js';

export const createBooking = asyncHandler(async (req, res) => {
  const { trainNo, journeyDate, seats } = req.body;

  const train = await Train.findOne({ trainNo });
  if (!train) throw new ApiError(404, `Train ${trainNo} not found`);

  const journey = toUTCDateOnly(journeyDate);
  if (!journey) throw new ApiError(400, 'Invalid journey date');
  if (journey.getTime() < todayUTC().getTime()) {
    throw new ApiError(400, 'Journey date cannot be in the past');
  }

  // Atomic seat reservation: the $gte guard means two concurrent bookings can
  // never drive seatsAvailable below zero.
  const updatedTrain = await Train.findOneAndUpdate(
    { trainNo, seatsAvailable: { $gte: seats } },
    { $inc: { seatsAvailable: -seats } },
    { new: true }
  );

  if (!updatedTrain) throw new ApiError(409, 'Not enough seats available');

  let booking;
  try {
    booking = await Booking.create({
      user: req.user._id,
      train: train._id,
      trainNo: train.trainNo,
      trainName: train.name,
      fromStation: train.fromStation,
      toStation: train.toStation,
      journeyDate: journey,
      seats,
      amount: round2(train.fare * seats),
      status: 'BOOKED',
      refund: 0
    });
  } catch (error) {
    // Compensating rollback: put the seats back if the booking document could
    // not be created. Works on standalone MongoDB without a replica set.
    try {
      await Train.updateOne({ _id: train._id }, { $inc: { seatsAvailable: seats } });
    } catch (rollbackError) {
      console.error('Failed to roll back seats after booking error:', rollbackError);
    }
    throw error;
  }

  res.status(201).json({
    message: 'Booking confirmed',
    booking,
    seatsAvailable: updatedTrain.seatsAvailable
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  res.json({ count: bookings.length, bookings });
});

export const getBookingByPnr = asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({
    pnr: req.params.pnr,
    user: req.user._id
  })
    .populate('user', 'firstName lastName email phone')
    .lean();

  if (!booking) throw new ApiError(404, 'Booking not found');

  res.json({ booking });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({
    pnr: req.params.pnr,
    user: req.user._id
  });

  if (!booking) throw new ApiError(404, 'Booking not found');
  if (booking.status !== 'BOOKED') throw new ApiError(409, 'This booking is already cancelled');

  const journey = toUTCDateOnly(booking.journeyDate);
  const days = daysBetween(todayUTC(), journey);

  if (days < 1) {
    throw new ApiError(400, 'Ticket cannot be cancelled on or after the journey date');
  }

  const refund = days >= 3 ? round2(booking.amount) : round2(booking.amount * 0.5);

  // Conditional update makes double-cancel safe: only one request can flip
  // BOOKED -> CANCELLED, so seats are released exactly once.
  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, user: req.user._id, status: 'BOOKED' },
    { $set: { status: 'CANCELLED', refund, cancelledAt: new Date() } },
    { new: true }
  );

  if (!cancelled) throw new ApiError(409, 'This booking is already cancelled');

  await Train.updateOne(
    { _id: booking.train },
    { $inc: { seatsAvailable: booking.seats } }
  );

  res.json({
    message: 'Booking cancelled successfully',
    booking: cancelled,
    refund
  });
});
