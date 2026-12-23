import type { NextFunction, Request, Response } from "express";
import ErrorHandler from "../../common/errorHandler";
import type { CreateExpenseInput } from "../../utils/validator";
import {
  createExpenseService,
  deleteExpenseService,
  listExpensesService,
} from "./expense.service";

export const listExpensesController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const expenses = await listExpensesService();
    return res.status(200).json({ success: true, expenses });
  } catch (error) {
    if (error instanceof ErrorHandler) return next(error);
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};

export const createExpenseController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const expense = await createExpenseService(
      req.body as CreateExpenseInput,
    );
    return res.status(201).json({
      success: true,
      message: "Expense recorded successfully.",
      expense,
    });
  } catch (error) {
    if (error instanceof ErrorHandler) return next(error);
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};

export const deleteExpenseController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const expense = await deleteExpenseService(String(req.params.id));
    return res.status(200).json({
      success: true,
      message: "Expense deleted successfully.",
      expense,
    });
  } catch (error) {
    if (error instanceof ErrorHandler) return next(error);
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};
