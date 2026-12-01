import { Booking } from '../models/Booking.js';
import { Train } from '../models/Train.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { round2 } from '../utils/date.js';

export const getStats = asyncHandler(async (_req, res) => {
  const [trains, customers, activeBookings, revenueAgg, refundAgg] = await Promise.all([
    Train.countDocuments(),
    User.countDocuments({ role: 'USER' }),
    Booking.countDocuments({ status: 'BOOKED' }),
    Booking.aggregate([
      { $match: { status: 'BOOKED' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]),
    Booking.aggregate([{ $group: { _id: null, total: { $sum: '$refund' } } }])
  ]);

  res.json({
    trains,
    customers,
    activeBookings,
    revenue: round2(revenueAgg[0]?.total ?? 0),
    totalRefunded: round2(refundAgg[0]?.total ?? 0)
  });
});

export const getPopularRoutes = asyncHandler(async (_req, res) => {
  const routes = await Booking.aggregate([
    { $match: { status: 'BOOKED' } },
    {
      $group: {
        _id: { fromStation: '$fromStation', toStation: '$toStation' },
        totalSeats: { $sum: '$seats' },
        totalBookings: { $sum: 1 },
        revenue: { $sum: '$amount' }
      }
    },
    { $sort: { totalSeats: -1, totalBookings: -1, '_id.fromStation': 1 } },
    { $limit: 5 },
    {
      $project: {
        _id: 0,
        fromStation: '$_id.fromStation',
        toStation: '$_id.toStation',
        totalSeats: 1,
        totalBookings: 1,
        revenue: 1
      }
    }
  ]);

  res.json({ routes });
});

export const getAllBookings = asyncHandler(async (_req, res) => {
  const bookings = await Booking.find()
    .populate('user', 'email firstName lastName')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ count: bookings.length, bookings });
});
