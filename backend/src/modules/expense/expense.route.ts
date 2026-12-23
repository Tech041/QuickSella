import { Router } from "express";
import { createExpenseSchema, validateBody } from "../../utils/validator";
import { authMiddleware } from "../auth/auth.middleware";
import {
  createExpenseController,
  deleteExpenseController,
  listExpensesController,
} from "./expense.controller";

const expenseRouter = Router();

expenseRouter.use(authMiddleware(["admin", "manager"]));

expenseRouter.get("/", listExpensesController);
expenseRouter.post(
  "/",
  validateBody(createExpenseSchema),
  createExpenseController,
);
expenseRouter.delete("/:id", deleteExpenseController);

export default expenseRouter;
