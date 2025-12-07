import mongoose, { Schema, Document } from 'mongoose';

export interface IExpense extends Document {
  monthId: mongoose.Types.ObjectId;
  name: string;
  amount: number;
  category: string;
  date: Date;
  completed: boolean;
  createdAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    monthId: {
      type: Schema.Types.ObjectId,
      ref: 'Month',
      required: [true, 'Month ID is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Expense name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount must be >= 0'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      maxlength: [100, 'Category cannot exceed 100 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    completed: {
      type: Boolean,
      default: false,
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

// Index on monthId for faster queries
ExpenseSchema.index({ monthId: 1 });

export default mongoose.model<IExpense>('Expense', ExpenseSchema);




