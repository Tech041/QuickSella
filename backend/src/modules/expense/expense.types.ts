import type { CreateExpenseInput } from "../../utils/validator";

export interface IExpense {
  category: CreateExpenseInput["category"];
  amount: number;
  date: Date;
  description: string;
}

export type NewExpense = IExpense;
