import mongoose, { Schema, Document } from 'mongoose';

export interface IMonth extends Document {
  year: number;
  month: number; // 1-12
  createdAt: Date;
}

const MonthSchema = new Schema<IMonth>(
  {
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: [2000, 'Year must be >= 2000'],
      max: [2100, 'Year must be <= 2100'],
    },
    month: {
      type: Number,
      required: [true, 'Month is required'],
      min: [1, 'Month must be between 1 and 12'],
      max: [12, 'Month must be between 1 and 12'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

// Compound index to ensure uniqueness of year-month combination
MonthSchema.index({ year: 1, month: 1 }, { unique: true });

export default mongoose.model<IMonth>('Month', MonthSchema);




