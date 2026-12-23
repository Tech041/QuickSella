import { Types } from "mongoose";
import ErrorHandler from "../../common/errorHandler";
import type { CreateExpenseInput } from "../../utils/validator";
import {
  createExpense,
  deleteExpenseById,
  listExpenses,
} from "./expense.repository";

export async function listExpensesService() {
  return listExpenses();
}

export async function createExpenseService(input: CreateExpenseInput) {
  return createExpense(input);
}

export async function deleteExpenseService(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new ErrorHandler(400, "Invalid expense ID.");
  }
  const expense = await deleteExpenseById(id);
  if (!expense) {
    throw new ErrorHandler(404, "Expense not found.");
  }
  return expense;
}
