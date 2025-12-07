import { Request, Response, NextFunction } from 'express';
import { MonthService } from '../services/monthService';
import { ApiError } from '../utils/ApiError';

const monthService = new MonthService();

export class MonthController {
  async createMonth(req: Request, res: Response, next: NextFunction) {
    try {
      const { year, month } = req.body;
      const newMonth = await monthService.createMonth(year, month);
      res.status(201).json({
        success: true,
        data: newMonth,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllMonths(req: Request, res: Response, next: NextFunction) {
    try {
      const months = await monthService.getAllMonths();
      res.json({
        success: true,
        data: months,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMonthById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const month = await monthService.getMonthById(id);
      
      if (!month) {
        throw new ApiError(404, 'Month not found');
      }

      res.json({
        success: true,
        data: month,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteMonth(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const deleted = await monthService.deleteMonth(id);
      
      if (!deleted) {
        throw new ApiError(404, 'Month not found');
      }

      res.json({
        success: true,
        message: 'Month deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}




