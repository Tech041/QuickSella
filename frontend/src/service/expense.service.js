import apiRequest from "../utils/apiRequest";

function normalizeExpense(expense) {
  if (!expense || typeof expense !== "object") {
    throw new Error("The server returned an invalid expense.");
  }
  const id = expense._id ?? expense.id;
  if (typeof id !== "string") {
    throw new Error("The server returned an expense without an ID.");
  }
  return {
    ...expense,
    id,
    date: typeof expense.date === "string" ? expense.date.slice(0, 10) : "",
  };
}

export async function listExpenses() {
  const { data } = await apiRequest.get("/expenses");
  if (!Array.isArray(data.expenses)) {
    throw new Error("The server returned an invalid expense list.");
  }
  return data.expenses.map(normalizeExpense);
}

export async function createExpense(expense) {
  const { data } = await apiRequest.post("/expenses", expense);
  return { ...data, expense: normalizeExpense(data.expense) };
}

export async function deleteExpense(id) {
  const { data } = await apiRequest.delete(
    `/expenses/${encodeURIComponent(id)}`,
  );
  return data;
}
