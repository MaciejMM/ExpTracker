import { Request, Response, NextFunction } from 'express';
import { SummaryService } from '../services/summaryService';
import { ApiError } from '../utils/ApiError';

const summaryService = new SummaryService();

export class SummaryController {
  async getSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const { monthId } = req.params;
      const summary = await summaryService.getSummaryForMonth(monthId);
      
      res.json({
        success: true,
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }
}




