import { Router } from 'express';
import {
  addVideosToRecordController,
  createFinanceRecordController,
  deleteFinanceRecordController,
  getFinanceDashboardController,
  recordPaymentController,
  updateFinanceRecordController,
} from '../controllers/finance.controller.js';
import { requireAdminAuth } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validator.middleware.js';
import {
  addPaymentSchema,
  addVideosSchema,
  createFinanceRecordSchema,
  updateFinanceRecordSchema,
} from '../validators/finance.validator.js';

const router = Router();

router.use(requireAdminAuth);

router.get('/', getFinanceDashboardController);
router.post('/', validateBody(createFinanceRecordSchema), createFinanceRecordController);
router.put('/:id', validateBody(updateFinanceRecordSchema), updateFinanceRecordController);
router.post('/:id/payments', validateBody(addPaymentSchema), recordPaymentController);
router.post('/:id/videos', validateBody(addVideosSchema), addVideosToRecordController);
router.delete('/:id', deleteFinanceRecordController);

export default router;
