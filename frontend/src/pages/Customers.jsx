
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getPaymentMethodLabel,
  PAYMENT_METHODS,
} from "../constants/paymentMethods";
import {
  listSales,
  recordSalePayment,
} from "../service/sales.service";
import { useAuthStore } from "../store/useAuthStore";

function Customers() {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedSaleId, setSelectedSaleId] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [message, setMessage] = useState("");
  const {
    data: sales = [],
    isPending: isLoadingSales,
    isError: hasSalesLoadError,
    error: salesLoadError,
  } = useQuery({
    queryKey: ["sales"],
    queryFn: listSales,
    enabled: Boolean(token),
  });
  const paymentMutation = useMutation({
    mutationFn: recordSalePayment,
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["sales"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
      ]);
      setSelectedSaleId(null);
      setPaymentAmount("");
      setPaymentMethod("cash");
      setMessage("Payment recorded successfully.");
      toast.success(result.message || "Payment recorded successfully.");
    },
  });

  const customers = Object.values(
    sales.reduce((result, sale) => {
      const name = sale.customerName?.trim();
      if (!name) return result;

      const key = name.toLowerCase();

      if (!result[key]) {
        result[key] = {
          name,
          phone: sale.customerPhone || "",
          totalSpent: 0,
          totalPaid: 0,
          balance: 0,
          purchases: [],
        };
      }

      const customer = result[key];

      customer.totalSpent += Number(sale.total || 0);
      customer.totalPaid += Number(sale.amountPaid || 0);
      customer.balance += Number(sale.outstandingBalance || 0);
      customer.purchases.push(sale);

      if (!customer.phone && sale.customerPhone) {
        customer.phone = sale.customerPhone;
      }

      return result;
    }, {})
  );

  customers.sort((a, b) => b.balance - a.balance);

  const totalDebt = customers.reduce(
    (sum, customer) => sum + customer.balance,
    0
  );

  const customersWithDebt = customers.filter(
    (customer) => customer.balance > 0
  ).length;

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm);

    const matchesFilter =
      filter === "All" ||
      (filter === "Outstanding" && customer.balance > 0) ||
      (filter === "Paid" && customer.balance <= 0);

    return matchesSearch && matchesFilter;
  });

  function handleRecordPayment(sale) {
    const amount = Number(paymentAmount);
    const balance = Number(sale.outstandingBalance || 0);

    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage("Enter a valid payment amount.");
      return;
    }

    if (amount > balance) {
      setMessage("Payment cannot be greater than the outstanding balance.");
      return;
    }

    paymentMutation.mutate({
      id: sale.id,
      amount,
      paymentMethod,
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Customers</h1>
        <p className="mt-2 text-gray-500">
          Search customers and monitor their outstanding payments.
        </p>
      </div>

      {message && (
        <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-700">
          {message}
          <button
            onClick={() => setMessage("")}
            className="ml-3 font-bold"
          >
            Close
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Customers</p>
          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {customers.length}
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Customers With Debt</p>
          <h2 className="mt-2 text-3xl font-bold text-orange-600">
            {customersWithDebt}
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Outstanding Debt</p>
          <h2 className="mt-2 text-3xl font-bold text-red-600">
            ₦{totalDebt.toLocaleString()}
          </h2>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <label className="mb-2 block font-medium text-gray-700">
          Search Customer
        </label>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Enter customer name or phone number..."
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <div className="mt-4 flex flex-wrap gap-2">
          {["All", "Outstanding", "Paid"].map((option) => (
            <button
              key={option}
              onClick={() => setFilter(option)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                filter === option
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {option === "All"
                ? "All Customers"
                : option === "Paid"
                  ? "Fully Paid"
                  : "Outstanding"}
            </button>
          ))}
        </div>
      </div>

      {/* Customer List */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="p-5">
          <h2 className="text-xl font-bold text-gray-800">
            Customer List ({filteredCustomers.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Purchases</th>
                <th className="p-4">Total Spent</th>
                <th className="p-4">Amount Paid</th>
                <th className="p-4">Outstanding</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {isLoadingSales ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-500">
                    Loading customers...
                  </td>
                </tr>
              ) : hasSalesLoadError ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-red-600">
                    {salesLoadError.response?.data?.message ||
                      salesLoadError.message}
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-500">
                    No matching customers found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr
                    key={customer.name.toLowerCase()}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="p-4 font-medium">{customer.name}</td>
                    <td className="p-4">{customer.phone || "Not provided"}</td>
                    <td className="p-4">{customer.purchases.length}</td>
                    <td className="p-4">
                      ₦{customer.totalSpent.toLocaleString()}
                    </td>
                    <td className="p-4">
                      ₦{customer.totalPaid.toLocaleString()}
                    </td>
                    <td className="p-4 font-semibold text-red-600">
                      ₦{customer.balance.toLocaleString()}
                    </td>
                    <td className="p-4">
                      {customer.balance <= 0 ? (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                          Paid
                        </span>
                      ) : (
                        <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                          Outstanding
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Purchase History and Payments */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-800">
          Purchase History and Payments
        </h2>

        {filteredCustomers.map((customer) => (
          <div
            key={customer.name.toLowerCase()}
            className="rounded-xl bg-white p-5 shadow-sm"
          >
            <h3 className="mb-3 font-bold text-gray-800">
              {customer.name}
            </h3>

            {customer.purchases.map((sale) => (
              <div
                key={sale.id}
                className="border-t py-4"
              >
                <div className="flex flex-wrap justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium">
                      {sale.items
                        ? sale.items
                            .map((item) => `${item.name} (${item.quantity})`)
                            .join(", ")
                        : `${sale.name || "Medicine"} (${sale.quantity || 0})`}
                    </p>
                    <p className="text-gray-500">
                      {sale.createdAt
                        ? new Date(sale.createdAt).toLocaleString()
                        : "Date not recorded"}
                    </p>
                  </div>

                  <div>
                    <p className="font-semibold">
                      Total: ₦{Number(sale.total || 0).toLocaleString()}
                    </p>
                    <p>
                      Paid: ₦{Number(sale.amountPaid || 0).toLocaleString()}
                    </p>
                    <p className="font-semibold text-red-600">
                      Balance: ₦
                      {Number(sale.outstandingBalance || 0).toLocaleString()}
                    </p>
                    <p
                      className={
                        Number(sale.outstandingBalance) > 0
                          ? "text-orange-600"
                          : "text-green-600"
                      }
                    >
                      {sale.paymentStatus || "Paid"}
                    </p>
                  </div>
                </div>

                {Number(sale.outstandingBalance) > 0 && (
                  <div className="mt-3">
                    {selectedSaleId === sale.id ? (
                      <div className="max-w-sm space-y-3 rounded-lg bg-gray-50 p-4">
                        <label className="block text-sm font-medium text-gray-700">
                          Enter amount received (₦)
                        </label>

                        <input
                          type="number"
                          min="1"
                          max={sale.outstandingBalance}
                          step="0.01"
                          value={paymentAmount}
                          onChange={(e) => setPaymentAmount(e.target.value)}
                          placeholder="Enter payment amount"
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                        />

                        <label className="block text-sm font-medium text-gray-700">
                          Payment method
                        </label>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                        >
                          {PAYMENT_METHODS.map((method) => (
                            <option key={method.value} value={method.value}>
                              {method.label}
                            </option>
                          ))}
                        </select>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleRecordPayment(sale)}
                            disabled={paymentMutation.isPending}
                            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                          >
                            {paymentMutation.isPending
                              ? "Saving..."
                              : "Save Payment"}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSaleId(null);
                              setPaymentAmount("");
                            }}
                            disabled={paymentMutation.isPending}
                            className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-300"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedSaleId(sale.id);
                          setPaymentAmount("");
                          setPaymentMethod("cash");
                          setMessage("");
                        }}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        Record Payment
                      </button>
                    )}
                  </div>
                )}

                {(sale.payments?.length > 0 ||
                  sale.paymentHistory?.length > 0) && (
                  <div className="mt-3 rounded-lg bg-gray-50 p-3">
                    <p className="mb-2 text-sm font-semibold text-gray-700">
                      Payment History
                    </p>

                    {(sale.payments?.length
                      ? sale.payments
                      : sale.paymentHistory
                    ).map((payment, index) => (
                      <p key={index} className="text-sm text-gray-600">
                        ₦{Number(payment.amount).toLocaleString()}
                        {payment.method
                          ? ` — ${getPaymentMethodLabel(payment.method)}`
                          : ""}
                        {" — "}
                        {payment.paidAt
                          ? new Date(payment.paidAt).toLocaleString()
                          : payment.date || "Date not recorded"}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Customers;
