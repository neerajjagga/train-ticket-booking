import { Router } from 'express';
import {
  getAllBookings,
  getPopularRoutes,
  getStats
} from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, requireRole('ADMIN'));

router.get('/stats', getStats);
router.get('/popular-routes', getPopularRoutes);
router.get('/bookings', getAllBookings);

export default router;
