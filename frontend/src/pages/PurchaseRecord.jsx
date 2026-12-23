import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { listProducts } from "../service/product.service";
import {
  createPurchase,
  listPurchases,
  updatePurchasePaymentStatus,
} from "../service/purchase.service";
import { listSuppliers } from "../service/supplier.service";
import { useAuthStore } from "../store/useAuthStore";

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

function PurchaseRecords() {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const [supplierId, setSupplierId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(getToday);
  const [paymentStatus, setPaymentStatus] = useState("Paid");
  const [items, setItems] = useState([
    { productId: "", quantity: "", costPrice: "" },
  ]);

  const productsQuery = useQuery({
    queryKey: ["products"],
    queryFn: listProducts,
    enabled: Boolean(token),
  });
  const suppliersQuery = useQuery({
    queryKey: ["suppliers"],
    queryFn: listSuppliers,
    enabled: Boolean(token),
  });
  const purchasesQuery = useQuery({
    queryKey: ["purchases"],
    queryFn: listPurchases,
    enabled: Boolean(token),
  });

  const products = productsQuery.data ?? [];
  const suppliers = suppliersQuery.data ?? [];
  const purchases = purchasesQuery.data ?? [];
  const totalCost = items.reduce(
    (total, item) =>
      total + Number(item.quantity || 0) * Number(item.costPrice || 0),
    0,
  );
  const invalidatePurchases = async () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["purchases"] }),
      queryClient.invalidateQueries({ queryKey: ["products"] }),
      queryClient.invalidateQueries({ queryKey: ["inventoryMetrics"] }),
      queryClient.invalidateQueries({ queryKey: ["expiryReport"] }),
      queryClient.invalidateQueries({ queryKey: ["reports"] }),
    ]);

  const createMutation = useMutation({
    mutationFn: createPurchase,
    onSuccess: async (result) => {
      await invalidatePurchases();
      setSupplierId("");
      setInvoiceNumber("");
      setPurchaseDate(getToday());
      setPaymentStatus("Paid");
      setItems([{ productId: "", quantity: "", costPrice: "" }]);
      toast.success(
        result.message || "Purchase recorded and inventory updated.",
      );
    },
  });
  const paymentMutation = useMutation({
    mutationFn: updatePurchasePaymentStatus,
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["purchases"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
      ]);
      toast.success(result.message || "Payment status updated.");
    },
  });

  function updateItem(index, field, value) {
    setItems((currentItems) =>
      currentItems.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
  }

  function addItem() {
    setItems((currentItems) => [
      ...currentItems,
      { productId: "", quantity: "", costPrice: "" },
    ]);
  }

  function removeItem(index) {
    if (items.length === 1) {
      toast.warning("A purchase must contain at least one medicine.");
      return;
    }
    setItems((currentItems) =>
      currentItems.filter((_, itemIndex) => itemIndex !== index),
    );
  }

  function handlePurchase(event) {
    event.preventDefault();
    if (!supplierId || !suppliers.some((supplier) => supplier.id === supplierId)) {
      toast.warning("Please select a supplier.");
      return;
    }
    if (
      !items.length ||
      items.some(
        (item) =>
          !item.productId ||
          !products.some((product) => product.id === item.productId) ||
          !Number.isInteger(Number(item.quantity)) ||
          Number(item.quantity) <= 0 ||
          item.costPrice === "" ||
          !Number.isFinite(Number(item.costPrice)) ||
          Number(item.costPrice) < 0,
      )
    ) {
      toast.warning("Please complete every medicine entry correctly.");
      return;
    }

    createMutation.mutate({
      supplierId,
      invoiceNumber,
      purchaseDate,
      paymentStatus,
      items: items.map((item) => ({
        productId: item.productId,
        quantity: Number(item.quantity),
        costPrice: Number(item.costPrice),
      })),
    });
  }

  const loadError =
    productsQuery.error || suppliersQuery.error || purchasesQuery.error;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Purchase Records</h1>
        <p className="mt-2 text-gray-500">
          Record medicines received from suppliers and track purchase costs.
        </p>
      </div>

      {loadError && (
        <p className="rounded-lg bg-red-50 p-4 text-red-700">
          {getErrorMessage(loadError)}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Purchases</p>
          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {purchases.length}
          </h2>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Purchase Cost</p>
          <h2 className="mt-2 text-3xl font-bold text-green-700">
            ₦
            {purchases
              .reduce((sum, purchase) => sum + Number(purchase.totalCost || 0), 0)
              .toLocaleString()}
          </h2>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Suppliers</p>
          <h2 className="mt-2 text-3xl font-bold text-purple-600">
            {suppliers.length}
          </h2>
        </div>
      </div>

      <form
        onSubmit={handlePurchase}
        className="space-y-6 rounded-xl bg-white p-6 shadow-sm"
      >
        <h2 className="text-xl font-bold text-gray-800">Record New Purchase</h2>

        {productsQuery.isPending || suppliersQuery.isPending ? (
          <p className="text-gray-500">Loading products and suppliers...</p>
        ) : productsQuery.isError || suppliersQuery.isError ? (
          <p className="rounded-lg bg-red-50 p-4 text-red-700">
            {getErrorMessage(productsQuery.error || suppliersQuery.error)}
          </p>
        ) : suppliers.length === 0 ? (
          <p className="rounded-lg bg-orange-50 p-4 text-orange-700">
            Add a supplier on the Suppliers page before recording a purchase.
          </p>
        ) : products.length === 0 ? (
          <p className="rounded-lg bg-orange-50 p-4 text-orange-700">
            Add medicines on the Medicines page before recording a purchase.
          </p>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-600">
                  Supplier
                </label>
                <select
                  value={supplierId}
                  onChange={(event) => setSupplierId(event.target.value)}
                  className="w-full rounded-lg border p-3"
                  required
                >
                  <option value="">Select supplier</option>
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-600">
                  Invoice Number
                </label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(event) => setInvoiceNumber(event.target.value)}
                  placeholder="Enter invoice number"
                  className="w-full rounded-lg border p-3"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-600">
                  Purchase Date
                </label>
                <input
                  type="date"
                  value={purchaseDate}
                  onChange={(event) => setPurchaseDate(event.target.value)}
                  className="w-full rounded-lg border p-3"
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-gray-800">
                  Medicines Received
                </h3>
                <button
                  type="button"
                  onClick={addItem}
                  className="rounded-lg bg-blue-50 px-4 py-2 font-semibold text-blue-700 hover:bg-blue-100"
                >
                  + Add Another Medicine
                </button>
              </div>

              {items.map((item, index) => (
                <div
                  key={index}
                  className="grid gap-4 rounded-lg border border-gray-200 p-4 md:grid-cols-4"
                >
                  <div>
                    <label className="mb-2 block text-sm text-gray-600">
                      Medicine and Brand
                    </label>
                    <select
                      value={item.productId}
                      onChange={(event) =>
                        updateItem(index, "productId", event.target.value)
                      }
                      className="w-full rounded-lg border p-3"
                      required
                    >
                      <option value="">Select medicine</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.generic} — {product.brand || "No brand"}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm text-gray-600">
                      Quantity Received
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={item.quantity}
                      onChange={(event) =>
                        updateItem(index, "quantity", event.target.value)
                      }
                      placeholder="Quantity"
                      className="w-full rounded-lg border p-3"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm text-gray-600">
                      Cost Price Per Unit (₦)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.costPrice}
                      onChange={(event) =>
                        updateItem(index, "costPrice", event.target.value)
                      }
                      placeholder="Cost price"
                      className="w-full rounded-lg border p-3"
                      required
                    />
                  </div>
                  <div className="flex flex-col justify-end">
                    <p className="mb-3 font-semibold text-gray-700">
                      Line Total: ₦
                      {(
                        Number(item.quantity || 0) *
                        Number(item.costPrice || 0)
                      ).toLocaleString()}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="rounded-lg bg-red-50 px-3 py-3 font-semibold text-red-600 hover:bg-red-100"
                    >
                      Remove Item
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-600">
                  Payment Status
                </label>
                <select
                  value={paymentStatus}
                  onChange={(event) => setPaymentStatus(event.target.value)}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="Paid">Paid</option>
                  <option value="Unpaid">Unpaid</option>
                  <option value="Partially Paid">Partially Paid</option>
                </select>
              </div>
              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-sm text-gray-600">Total Purchase Cost</p>
                <h2 className="mt-1 text-2xl font-bold text-green-700">
                  ₦{totalCost.toLocaleString()}
                </h2>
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
              className="w-full rounded-lg bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-60"
            >
              {createMutation.isPending ? "Saving..." : "Save Purchase Record"}
            </button>
          </>
        )}
      </form>

      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="p-5">
          <h2 className="text-xl font-bold text-gray-800">Purchase History</h2>
          <p className="mt-1 text-sm text-gray-500">
            Previously recorded supplier purchases.
          </p>
          {paymentMutation.error && (
            <p className="mt-3 text-sm text-red-600">
              {getErrorMessage(paymentMutation.error)}
            </p>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Invoice</th>
                <th className="p-4">Supplier</th>
                <th className="p-4">Medicines</th>
                <th className="p-4">Total Cost</th>
                <th className="p-4">Payment Status</th>
                <th className="p-4">Update Payment</th>
              </tr>
            </thead>
            <tbody>
              {purchasesQuery.isPending ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-500">
                    Loading purchases...
                  </td>
                </tr>
              ) : purchasesQuery.isError ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-red-600">
                    {getErrorMessage(purchasesQuery.error)}
                  </td>
                </tr>
              ) : purchases.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-500">
                    No purchase records yet.
                  </td>
                </tr>
              ) : (
                purchases.map((purchase) => (
                  <tr key={purchase.id} className="border-t align-top">
                    <td className="whitespace-nowrap p-4">
                      {purchase.purchaseDate}
                    </td>
                    <td className="p-4">{purchase.invoiceNumber}</td>
                    <td className="p-4 font-medium">{purchase.supplierName}</td>
                    <td className="min-w-64 p-4">
                      {(purchase.items || []).map((item, index) => (
                        <p key={`${purchase.id}-${index}`} className="mb-2 text-sm">
                          {item.name} ({item.brand}) — {item.quantity} units
                        </p>
                      ))}
                    </td>
                    <td className="whitespace-nowrap p-4 font-semibold">
                      ₦{Number(purchase.totalCost || 0).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          purchase.paymentStatus === "Paid"
                            ? "bg-green-100 text-green-700"
                            : purchase.paymentStatus === "Unpaid"
                              ? "bg-red-100 text-red-700"
                              : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {purchase.paymentStatus}
                      </span>
                    </td>
                    <td className="min-w-44 p-4">
                      <select
                        value={purchase.paymentStatus || "Unpaid"}
                        onChange={(event) =>
                          paymentMutation.mutate({
                            id: purchase.id,
                            paymentStatus: event.target.value,
                          })
                        }
                        disabled={paymentMutation.isPending}
                        className="w-full rounded-lg border border-gray-300 bg-white p-2 text-sm outline-none focus:border-green-600 disabled:opacity-60"
                      >
                        <option value="Unpaid">Unpaid</option>
                        <option value="Partially Paid">Partially Paid</option>
                        <option value="Paid">Paid</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default PurchaseRecords;
