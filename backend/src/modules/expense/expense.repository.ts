import { Expense } from "./expense.model";
import type { NewExpense } from "./expense.types";

export function createExpense(input: NewExpense) {
  return Expense.create(input);
}

export function listExpenses() {
  return Expense.find().sort({ date: -1, createdAt: -1 }).lean();
}

export function deleteExpenseById(id: string) {
  return Expense.findByIdAndDelete(id).lean();
}

