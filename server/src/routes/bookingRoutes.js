import { Router } from 'express';
import {
  cancelBooking,
  createBooking,
  getBookingByPnr,
  getMyBookings
} from '../controllers/bookingController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createBookingSchema, pnrParamSchema } from '../validation/bookings.js';

const router = Router();

router.use(authenticate, requireRole('USER'));

router.post('/', validate(createBookingSchema), createBooking);
router.get('/mine', getMyBookings);
router.get('/:pnr', validate(pnrParamSchema, 'params'), getBookingByPnr);
router.post('/:pnr/cancel', validate(pnrParamSchema, 'params'), cancelBooking);

export default router;
