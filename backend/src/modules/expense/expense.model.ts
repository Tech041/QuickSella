import { model, Schema } from "mongoose";
import type { IExpense } from "./expense.types";
import { expenseCategories } from "../../utils/validator";

const expenseSchema = new Schema<IExpense>(
  {
    category: { type: String, enum: expenseCategories, required: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true },
    description: { type: String, default: "", trim: true },
  },
  { timestamps: true },
);

export const Expense = model<IExpense>("Expense", expenseSchema);
