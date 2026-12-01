import { z } from 'zod';

const stationSchema = z
  .string({ required_error: 'Station name is required' })
  .trim()
  .min(2, 'Station name must be at least 2 characters')
  .max(80, 'Station name is too long');

const trainNoSchema = z.coerce
  .number({ invalid_type_error: 'Train number must be a number' })
  .int('Train number must be a whole number')
  .positive('Train number must be positive');

const trainNameSchema = z
  .string({ required_error: 'Train name is required' })
  .trim()
  .min(2, 'Train name must be at least 2 characters')
  .max(100, 'Train name is too long');

const seatsSchema = z.coerce
  .number({ invalid_type_error: 'Seats available must be a number' })
  .int('Seats available must be a whole number')
  .min(0, 'Seats available cannot be negative')
  .max(100000, 'Seats available is too high');

const fareSchema = z.coerce
  .number({ invalid_type_error: 'Fare must be a number' })
  .min(0, 'Fare cannot be negative')
  .max(1000000, 'Fare is too high');

const differentStations = (data) =>
  !data.fromStation ||
  !data.toStation ||
  data.fromStation.toLowerCase() !== data.toStation.toLowerCase();

export const createTrainSchema = z
  .object({
    trainNo: trainNoSchema,
    name: trainNameSchema,
    fromStation: stationSchema,
    toStation: stationSchema,
    seatsAvailable: seatsSchema,
    fare: fareSchema
  })
  .refine(differentStations, {
    message: 'Origin and destination stations must be different',
    path: ['toStation']
  });

export const updateTrainSchema = z
  .object({
    trainNo: trainNoSchema.optional(),
    name: trainNameSchema.optional(),
    fromStation: stationSchema.optional(),
    toStation: stationSchema.optional(),
    seatsAvailable: seatsSchema.optional(),
    fare: fareSchema.optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update'
  })
  .refine(differentStations, {
    message: 'Origin and destination stations must be different',
    path: ['toStation']
  });

export const listTrainsQuerySchema = z.object({
  q: z.string().trim().max(80, 'Search text is too long').optional().default('')
});

export const searchTrainsQuerySchema = z.object({
  from: z
    .string({ required_error: 'From station is required' })
    .trim()
    .min(1, 'From station is required')
    .max(80, 'From station is too long'),
  to: z
    .string({ required_error: 'To station is required' })
    .trim()
    .min(1, 'To station is required')
    .max(80, 'To station is too long')
});
