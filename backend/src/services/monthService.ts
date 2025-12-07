import Month, { IMonth } from '../models/Month';
import { ApiError } from '../utils/ApiError';
import mongoose from 'mongoose';

export class MonthService {
  async createMonth(year: number, month: number): Promise<IMonth> {
    try {
      const newMonth = new Month({ year, month });
      return await newMonth.save();
    } catch (error: any) {
      if (error.code === 11000) {
        throw new ApiError(400, 'Month with this year and month already exists');
      }
      throw error;
    }
  }

  async getAllMonths(): Promise<IMonth[]> {
    return await Month.find().sort({ year: -1, month: -1 });
  }

  async getMonthById(id: string): Promise<IMonth | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ApiError(400, 'Invalid month ID');
    }
    return await Month.findById(id);
  }

  async deleteMonth(id: string): Promise<boolean> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ApiError(400, 'Invalid month ID');
    }
    const result = await Month.findByIdAndDelete(id);
    return !!result;
  }
}




