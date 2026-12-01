import { Router } from 'express';
import {
  createTrain,
  deleteTrain,
  getAvailability,
  listTrains,
  searchTrains,
  updateTrain
} from '../controllers/trainController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createTrainSchema,
  listTrainsQuerySchema,
  searchTrainsQuerySchema,
  updateTrainSchema
} from '../validation/trains.js';

const router = Router();

router.use(authenticate);

// /search must be declared before /:trainNo-style routes.
router.get('/search', validate(searchTrainsQuerySchema, 'query'), searchTrains);
router.get('/', validate(listTrainsQuerySchema, 'query'), listTrains);
router.get('/:trainNo/availability', getAvailability);

router.post('/', requireRole('ADMIN'), validate(createTrainSchema), createTrain);
router.put('/:trainNo', requireRole('ADMIN'), validate(updateTrainSchema), updateTrain);
router.delete('/:trainNo', requireRole('ADMIN'), deleteTrain);

export default router;
