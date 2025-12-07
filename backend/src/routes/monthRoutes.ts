import { Router, type IRouter } from 'express';
import { MonthController } from '../controllers/monthController';
import { validate } from '../middleware/validator';
import {
  createMonthSchema,
  getMonthSchema,
} from '../validators/monthValidator';

const router: IRouter = Router();
const monthController = new MonthController();

router.post(
  '/',
  validate(createMonthSchema),
  monthController.createMonth.bind(monthController)
);

router.get('/', monthController.getAllMonths.bind(monthController));

router.get(
  '/:id',
  validate(getMonthSchema),
  monthController.getMonthById.bind(monthController)
);

router.delete(
  '/:id',
  validate(getMonthSchema),
  monthController.deleteMonth.bind(monthController)
);

export default router;
