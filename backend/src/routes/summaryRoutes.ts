import { Router, type IRouter } from 'express';
import { SummaryController } from '../controllers/summaryController';
import { validate } from '../middleware/validator';
import { getSummarySchema } from '../validators/expenseValidator';

const router: IRouter = Router();
const summaryController = new SummaryController();

router.get(
  '/:monthId',
  validate(getSummarySchema),
  summaryController.getSummary.bind(summaryController)
);

export default router;
