
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getPaymentMethodLabel,
  PAYMENT_METHODS,
} from "../constants/paymentMethods";
import { listProducts } from "../service/product.service";
import {
  createSale,
  deleteSale as deleteSaleRequest,
  listSales,
  markSaleAsPaid as markSaleAsPaidRequest,
} from "../service/sales.service";
import { useAuthStore } from "../store/useAuthStore";

function Sales() {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const {
    data: inventory = [],
    isPending: isLoadingProducts,
    isError: hasProductLoadError,
    error: productLoadError,
  } = useQuery({
    queryKey: ["products"],
    queryFn: listProducts,
    enabled: Boolean(token),
  });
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
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [settlementSale, setSettlementSale] = useState(null);
  const [settlementMethod, setSettlementMethod] = useState("cash");

  const [cartItems, setCartItems] = useState([
    { rowId: 1, medicineId: "", quantity: "" },
  ]);
  const nextRowId = useRef(2);

  function createRowId() {
    const rowId = nextRowId.current;
    nextRowId.current += 1;
    return rowId;
  }

  const createSaleMutation = useMutation({
    mutationFn: createSale,
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["sales"] }),
        queryClient.invalidateQueries({ queryKey: ["products"] }),
        queryClient.invalidateQueries({ queryKey: ["inventoryMetrics"] }),
        queryClient.invalidateQueries({ queryKey: ["expiryReport"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
      ]);
      setCustomerName("");
      setCustomerPhone("");
      setAmountPaid("");
      setPaymentMethod("cash");
      setCartItems([{ rowId: createRowId(), medicineId: "", quantity: "" }]);
      toast.success(result.message || "Sale recorded successfully.");
    },
  });
  const markSaleMutation = useMutation({
    mutationFn: markSaleAsPaidRequest,
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["sales"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
      ]);
      setSettlementSale(null);
      toast.success(result.message || "Sale payment updated successfully.");
    },
  });
  const deleteSaleMutation = useMutation({
    mutationFn: deleteSaleRequest,
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["sales"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
      ]);
      toast.success(result.message || "Sales record deleted.");
    },
  });

  // Calculate each selected product and the complete bill
  const selectedItems = cartItems.map((cartItem) => {
    const product = inventory.find(
      (item) => item.id === cartItem.medicineId
    );

    const quantity = Number(cartItem.quantity || 0);
    const unitPrice = Number(product?.sellingPrice || 0);

    return {
      ...cartItem,
      product,
      quantity,
      unitPrice,
      subtotal: quantity * unitPrice,
    };
  });

  const total = selectedItems.reduce(
    (sum, item) => sum + item.subtotal,
    0
  );

  const amountPaidValue =
    amountPaid === "" ? total : Number(amountPaid);

  const outstandingBalance = Math.max(
    total - amountPaidValue,
    0
  );

  function updateCartItem(rowId, field, value) {
    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item.rowId === rowId
          ? { ...item, [field]: value }
          : item
      )
    );

    setAmountPaid("");
  }

  function addAnotherItem() {
    setCartItems((previousItems) => [
      ...previousItems,
      {
        rowId: createRowId(),
        medicineId: "",
        quantity: "",
      },
    ]);

    setAmountPaid("");
  }

  function removeCartItem(rowId) {
    setCartItems((previousItems) => {
      const remainingItems = previousItems.filter(
        (item) => item.rowId !== rowId
      );

      return remainingItems.length > 0
        ? remainingItems
        : [{ rowId: createRowId(), medicineId: "", quantity: "" }];
    });

    setAmountPaid("");
  }

  function handleSale(e) {
    e.preventDefault();

    if (!customerName.trim()) {
      toast.warning("Please enter the customer's name.");
      return;
    }

    // Check every product and quantity
    for (const item of selectedItems) {
      if (
        !item.product ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        toast.warning("Please select every product and enter a valid quantity.");
        return;
      }
    }

    // Combine quantities if the same product appears more than once
    const quantitiesByProduct = new Map();

    selectedItems.forEach((item) => {
      const id = item.product.id;
      quantitiesByProduct.set(
        id,
        (quantitiesByProduct.get(id) || 0) + item.quantity,
      );
    });

    for (const [productId, quantity] of quantitiesByProduct) {
      const product = inventory.find((item) => item.id === productId);
      if (!product || quantity > Number(product.quantity)) {
        toast.warning(
          `Not enough stock available for ${product?.name || "a selected product"}.`,
        );
        return;
      }
    }

    const paid = amountPaidValue;

    if (!Number.isFinite(paid) || paid < 0 || paid > total) {
      toast.warning("Amount paid cannot be less than zero or greater than the total.");
      return;
    }

    if (paid < total && !customerPhone.trim()) {
      toast.warning(
        "Please enter the customer's phone number because money is still owed.",
      );
      return;
    }
    if (paid > 0 && !paymentMethod) {
      toast.warning("Select a payment method.");
      return;
    }

    createSaleMutation.mutate({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      paymentMethod: paid > 0 ? paymentMethod : undefined,
      items: selectedItems.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
      amountPaid: paid,
    });
  }

  // Mark a transaction as fully paid
  function markSaleAsPaid(sale) {
    const balance = Number(sale.outstandingBalance || 0);

    if (balance <= 0) return;
    setSettlementSale(sale);
    setSettlementMethod("cash");
  }

  function confirmSalePayment(e) {
    e.preventDefault();
    if (!settlementSale) return;
    markSaleMutation.mutate({
      id: settlementSale.id,
      paymentMethod: settlementMethod,
    });
  }

  // Delete a sales record without restoring inventory
  function deleteSale(sale) {
    const confirmDelete = window.confirm(
      "Delete this sales record? The inventory quantity will NOT be restored.",
    );

    if (!confirmDelete) return;

    deleteSaleMutation.mutate(sale.id);
  }

  const totalRevenue = sales.reduce(
    (sum, sale) => sum + Number(sale.total || 0),
    0
  );

  const totalUnitsSold = sales.reduce((sum, sale) => {
    if (sale.items?.length) {
      return (
        sum +
        sale.items.reduce(
          (itemSum, item) => itemSum + Number(item.quantity || 0),
          0
        )
      );
    }

    // Support older sales records
    return sum + Number(sale.quantity || 0);
  }, 0);

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Sales
        </h1>

        <p className="mt-2 text-gray-500">
          Record customer purchases, multiple products and payments.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Sales</p>
          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {sales.length}
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Units Sold</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {totalUnitsSold}
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Sales Value</p>
          <h2 className="mt-2 text-3xl font-bold text-purple-600">
            ₦{totalRevenue.toLocaleString()}
          </h2>
        </div>
      </div>

      {/* Record Sale */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-bold text-gray-800">
          Record a Sale
        </h2>

        {isLoadingProducts ? (
          <p className="text-gray-500">Loading products...</p>
        ) : hasProductLoadError ? (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {productLoadError.response?.data?.message ||
              productLoadError.message}
          </p>
        ) : inventory.length === 0 ? (
          <p className="text-gray-500">
            No inventory available. Add products on the Inventory page first.
          </p>
        ) : (
          <form onSubmit={handleSale} className="space-y-6">
            {/* Customer Details */}
            <div>
              <h3 className="mb-3 font-semibold text-gray-700">
                Customer Details
              </h3>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Customer Name
                  </label>

                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter customer name"
                    className="w-full rounded-lg border p-3"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Customer Phone Number
                    {outstandingBalance > 0 && (
                      <span className="ml-1 text-red-500">*</span>
                    )}
                  </label>

                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={
                      outstandingBalance > 0
                        ? "Phone number required"
                        : "Optional for fully paid sales"
                    }
                    className="w-full rounded-lg border p-3"
                    required={outstandingBalance > 0}
                  />
                </div>
              </div>
            </div>

            {/* Products */}
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold text-gray-700">
                  Products Purchased
                </h3>

                <button
                  type="button"
                  onClick={addAnotherItem}
                  className="rounded-lg bg-blue-100 px-4 py-2 font-semibold text-blue-700 hover:bg-blue-200"
                >
                  + Add Another Item
                </button>
              </div>

              <div className="space-y-4">
                {selectedItems.map((item, index) => (
                  <div
                    key={item.rowId}
                    className="rounded-lg border border-gray-200 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="font-semibold text-gray-700">
                        Item {index + 1}
                      </h4>

                      <button
                        type="button"
                        onClick={() => removeCartItem(item.rowId)}
                        className="text-sm font-semibold text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-600">
                          Select Product
                        </label>

                        <select
                          value={item.medicineId}
                          onChange={(e) =>
                            updateCartItem(
                              item.rowId,
                              "medicineId",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border p-3"
                          required
                        >
                          <option value="">Choose product</option>

                          {inventory.map((product) => (
                            <option
                              key={product.id}
                              value={product.id}
                              disabled={Number(product.quantity) === 0}
                            >
                              {product.name} — {product.brand || "No brand"}
                              {" "}({product.quantity} available)
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-600">
                          Quantity
                        </label>

                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={item.quantity}
                          onChange={(e) =>
                            updateCartItem(
                              item.rowId,
                              "quantity",
                              e.target.value
                            )
                          }
                          placeholder="Enter quantity"
                          className="w-full rounded-lg border p-3"
                          required
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-600">
                          Item Total
                        </label>

                        <div className="rounded-lg bg-gray-50 p-3 font-semibold text-gray-800">
                          ₦{item.subtotal.toLocaleString()}
                        </div>

                        {item.product && (
                          <p className="mt-1 text-xs text-gray-500">
                            ₦{item.unitPrice.toLocaleString()} per unit
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Complete Bill */}
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm text-gray-500">
                Number of product lines: {cartItems.length}
              </p>

              <h2 className="mt-2 text-2xl font-bold text-green-700">
                Total Bill: ₦{total.toLocaleString()}
              </h2>
            </div>

            {/* Payment Details */}
            <div>
              <h3 className="mb-3 font-semibold text-gray-700">
                Payment Details
              </h3>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Amount Paid (₦)
                  </label>

                  <input
                    type="number"
                    min="0"
                    max={total}
                    step="0.01"
                    value={amountPaid === "" ? total : amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="w-full rounded-lg border p-3"
                    required
                  />

                  {amountPaidValue > 0 && (
                    <div className="mt-4">
                      <label
                        htmlFor="sale-payment-method"
                        className="mb-2 block text-sm font-medium text-gray-600"
                      >
                        Payment Method
                      </label>
                      <select
                        id="sale-payment-method"
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full rounded-lg border p-3"
                        required
                      >
                        {PAYMENT_METHODS.map((method) => (
                          <option key={method.value} value={method.value}>
                            {method.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <p className="mt-1 text-xs text-gray-500">
                    The full bill is entered by default. Change it if the customer pays less.
                  </p>
                </div>

                <div className="rounded-lg bg-blue-50 p-4">
                  <p className="text-sm text-gray-600">
                    Outstanding Balance
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-blue-700">
                    ₦{outstandingBalance.toLocaleString()}
                  </h2>

                  <p className="mt-1 text-sm text-gray-600">
                    Payment Status:{" "}
                    <span className="font-semibold">
                      {outstandingBalance === 0
                        ? "Paid"
                        : amountPaidValue > 0
                          ? "Partially Paid"
                          : "Unpaid"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={createSaleMutation.isPending}
              className="rounded-lg bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-60"
            >
              {createSaleMutation.isPending ? "Recording..." : "Complete Sale"}
            </button>
          </form>
        )}
      </div>

      {/* Sales History */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="p-5">
          <h2 className="text-xl font-bold text-gray-800">
            Sales History
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Products Purchased</th>
                <th className="p-4">Total</th>
                <th className="p-4">Amount Paid</th>
                <th className="p-4">Balance</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Payment Methods</th>
                <th className="p-4">Date</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {isLoadingSales ? (
                <tr>
                  <td colSpan="9" className="p-8 text-center text-gray-500">
                    Loading sales...
                  </td>
                </tr>
              ) : hasSalesLoadError ? (
                <tr>
                  <td colSpan="9" className="p-8 text-center text-red-600">
                    {salesLoadError.response?.data?.message ||
                      salesLoadError.message}
                  </td>
                </tr>
              ) : sales.length === 0 ? (
                <tr>
                  <td
                    colSpan="9"
                    className="p-8 text-center text-gray-500"
                  >
                    No sales recorded yet.
                  </td>
                </tr>
              ) : (
                sales.map((sale) => {
                  // Support both new multi-product and old sales records
                  const saleItems = sale.items?.length
                    ? sale.items
                    : [
                        {
                          name: sale.name,
                          brand: sale.brand,
                          quantity: sale.quantity,
                        },
                      ];

                  return (
                    <tr key={sale.id} className="border-t">
                      <td className="p-4 font-medium">
                        {sale.customerName || "Walk-in customer"}
                      </td>

                      <td className="min-w-56 p-4">
                        {saleItems.map((item, index) => (
                          <p key={index} className="mb-1 text-sm">
                            {item.name} ({item.brand || "No brand"}) ×{" "}
                            {item.quantity}
                          </p>
                        ))}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        ₦{Number(sale.total || 0).toLocaleString()}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        ₦
                        {Number(
                          sale.amountPaid ?? sale.total
                        ).toLocaleString()}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        ₦
                        {Number(
                          sale.outstandingBalance || 0
                        ).toLocaleString()}
                      </td>

                      <td className="p-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                            sale.paymentStatus === "Paid"
                              ? "bg-green-100 text-green-700"
                              : sale.paymentStatus === "Unpaid"
                                ? "bg-red-100 text-red-700"
                                : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {sale.paymentStatus || "Paid"}
                        </span>
                      </td>

                      <td className="min-w-40 p-4">
                        {sale.payments?.length ? (
                          sale.payments.map((payment, index) => (
                            <p
                              key={`${payment.paidAt}-${index}`}
                              className="mb-2"
                            >
                              <span className="font-medium">
                                {getPaymentMethodLabel(payment.method)}
                              </span>
                              {" — "}₦
                              {Number(payment.amount).toLocaleString()}
                            </p>
                          ))
                        ) : (
                          <span className="text-gray-500">Not recorded</span>
                        )}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        {sale.createdAt
                          ? new Date(sale.createdAt).toLocaleString()
                          : "—"}
                      </td>

                      <td className="space-y-2 p-4">
                        {Number(sale.outstandingBalance || 0) > 0 && (
                          <button
                            type="button"
                            onClick={() => markSaleAsPaid(sale)}
                            disabled={markSaleMutation.isPending}
                            className="block whitespace-nowrap font-semibold text-green-700 hover:text-green-900 disabled:opacity-50"
                          >
                            Mark as Paid
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => deleteSale(sale)}
                          disabled={deleteSaleMutation.isPending}
                          className="block font-semibold text-red-600 hover:text-red-800 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {settlementSale && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <form
              onSubmit={confirmSalePayment}
              className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl"
            >
              <h2 className="text-xl font-bold text-gray-800">
                Record Balance Payment
              </h2>
              <p className="text-gray-600">
                {settlementSale.customerName} is paying the remaining ₦
                {Number(settlementSale.outstandingBalance).toLocaleString()}.
              </p>
              <div>
                <label
                  htmlFor="settlement-payment-method"
                  className="mb-2 block text-sm font-medium text-gray-600"
                >
                  Payment Method
                </label>
                <select
                  id="settlement-payment-method"
                  value={settlementMethod}
                  onChange={(e) => setSettlementMethod(e.target.value)}
                  className="w-full rounded-lg border p-3"
                  required
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method.value} value={method.value}>
                      {method.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSettlementSale(null)}
                  disabled={markSaleMutation.isPending}
                  className="flex-1 rounded-lg border p-3 font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={markSaleMutation.isPending}
                  className="flex-1 rounded-lg bg-green-700 p-3 font-semibold text-white hover:bg-green-800 disabled:opacity-60"
                >
                  {markSaleMutation.isPending ? "Saving..." : "Confirm Payment"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default Sales;
