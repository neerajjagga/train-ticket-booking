import { z } from 'zod';
import { toUTCDateOnly, todayUTC } from '../utils/date.js';

export const createBookingSchema = z.object({
  trainNo: z.coerce
    .number({ invalid_type_error: 'Train number must be a number' })
    .int('Train number must be a whole number')
    .positive('Train number must be positive'),
  journeyDate: z
    .string({ required_error: 'Journey date is required' })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Journey date must use YYYY-MM-DD format')
    .refine((value) => toUTCDateOnly(value) !== null, 'Enter a valid journey date')
    .refine((value) => {
      const date = toUTCDateOnly(value);
      return date !== null && date.getTime() >= todayUTC().getTime();
    }, 'Journey date cannot be in the past'),
  seats: z.coerce
    .number({ invalid_type_error: 'Seats must be a number' })
    .int('Seats must be a whole number')
    .min(1, 'At least 1 seat is required')
});

export const pnrParamSchema = z.object({
  pnr: z.string().trim().uuid('Invalid PNR')
});
