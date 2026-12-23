import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createExpense,
  deleteExpense,
  listExpenses,
} from "../service/expense.service";
import { useAuthStore } from "../store/useAuthStore";

const categories = [
  "Electricity",
  "Rent",
  "Salaries",
  "Fuel",
  "Repairs",
  "Cleaning",
  "Internet",
  "Other",
];

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getErrorMessage(error) {
  return error?.response?.data?.message || error?.message;
}

function Expenses() {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(getToday);
  const [description, setDescription] = useState("");

  const expensesQuery = useQuery({
    queryKey: ["expenses"],
    queryFn: listExpenses,
    enabled: Boolean(token),
  });
  const expenses = expensesQuery.data ?? [];
  const invalidateExpenses = async () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["expenses"] }),
      queryClient.invalidateQueries({ queryKey: ["reports"] }),
    ]);

  const createMutation = useMutation({
    mutationFn: createExpense,
    onSuccess: async (result) => {
      await invalidateExpenses();
      setCategory("");
      setAmount("");
      setDate(getToday());
      setDescription("");
      toast.success(result.message || "Expense recorded successfully.");
    },
  });
  const deleteMutation = useMutation({
    mutationFn: deleteExpense,
    onSuccess: async (result) => {
      await invalidateExpenses();
      toast.success(result.message || "Expense deleted successfully.");
    },
  });

  function handleSubmit(event) {
    event.preventDefault();
    if (
      !category ||
      !amount ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !date
    ) {
      toast.warning("Please fill in the required expense details.");
      return;
    }

    createMutation.mutate({
      category,
      amount: Number(amount),
      date,
      description,
    });
  }

  function handleDelete(id) {
    deleteMutation.mutate(id);
  }

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0,
  );
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Expenses</h1>
        <p className="text-gray-500">
          Track and manage your pharmacy expenses.
        </p>
      </div>

      {expensesQuery.isError && (
        <p className="rounded-lg bg-red-50 p-4 text-red-700">
          {getErrorMessage(expensesQuery.error)}
        </p>
      )}

      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <p className="text-gray-500">Total Expenses</p>
        <h2 className="mt-2 text-3xl font-bold text-red-600">
          ₦{totalExpenses.toLocaleString()}
        </h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border bg-white p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-gray-800">Add New Expense</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Expense Category
            </label>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-lg border p-3"
              required
            >
              <option value="">Select category</option>
              {categories.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">
              Amount (₦)
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Enter amount"
              className="w-full rounded-lg border p-3"
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Date</label>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="w-full rounded-lg border p-3"
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">
              Description
            </label>
            <input
              type="text"
              maxLength="500"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Optional details"
              className="w-full rounded-lg border p-3"
            />
          </div>
        </div>
        {createMutation.error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {getErrorMessage(createMutation.error)}
          </p>
        )}
        <button
          type="submit"
          disabled={createMutation.isPending}
          className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {createMutation.isPending ? "Saving..." : "Save Expense"}
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold">Expense History</h2>
          {deleteMutation.error && (
            <p className="mt-2 text-sm text-red-600">
              {getErrorMessage(deleteMutation.error)}
            </p>
          )}
        </div>

        {expensesQuery.isPending ? (
          <p className="p-6 text-gray-500">Loading expenses...</p>
        ) : expensesQuery.isError ? null : expenses.length === 0 ? (
          <p className="p-6 text-gray-500">No expenses recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-4">Category</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id} className="border-t">
                    <td className="p-4">{expense.category}</td>
                    <td className="p-4">{expense.description || "—"}</td>
                    <td className="p-4">{expense.date}</td>
                    <td className="p-4 font-medium">
                      ₦{Number(expense.amount).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => handleDelete(expense.id)}
                        disabled={deleteMutation.isPending}
                        className="text-red-600 hover:text-red-800 disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Expenses;
