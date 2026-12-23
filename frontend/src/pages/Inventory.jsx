import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useProductSearch } from "../hooks/useProductSearch";
import {
  adjustProductStock,
  getInventoryMetrics,
  listProducts,
} from "../service/product.service";
import { useAuthStore } from "../store/useAuthStore";

function Inventory() {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const [selectedMedicine, setSelectedMedicine] = useState("");
  const [quantity, setQuantity] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [adjustment, setAdjustment] = useState(null);
  const [adjustmentQuantity, setAdjustmentQuantity] = useState("");

  const {
    data: medicines = [],
    isPending: isLoadingMedicines,
    isError: hasMedicineLoadError,
    error: medicineLoadError,
  } = useQuery({
    queryKey: ["products"],
    queryFn: listProducts,
    enabled: Boolean(token),
  });
  const {
    data: metrics = {
      totalItems: 0,
      totalUnits: 0,
      lowStock: 0,
      outOfStock: 0,
    },
    isError: hasMetricsError,
    error: metricsError,
  } = useQuery({
    queryKey: ["inventoryMetrics"],
    queryFn: getInventoryMetrics,
    enabled: Boolean(token),
  });
  const stockMutation = useMutation({
    mutationFn: adjustProductStock,
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["products"] }),
        queryClient.invalidateQueries({ queryKey: ["inventoryMetrics"] }),
        queryClient.invalidateQueries({ queryKey: ["expiryReport"] }),
      ]);
      setSelectedMedicine("");
      setQuantity("");
      setAdjustment(null);
      setAdjustmentQuantity("");
      toast.success(result.message || "Inventory updated successfully.");
    },
  });

  function addStock(e) {
    e.preventDefault();

    const medicine = medicines.find(
      (item) => item.id === selectedMedicine,
    );
    const amount = Number(quantity);

    if (!medicine || !Number.isSafeInteger(amount) || amount <= 0) {
      toast.warning("Please select a medicine and enter a valid quantity.");
      return;
    }

    stockMutation.mutate({
      id: medicine.id,
      action: "add",
      quantity: amount,
    });
  }

  function openAdjustment(item, type) {
    setAdjustment({
      medicineId: item.id,
      name: item.name,
      brand: item.brand || "",
      type,
    });

    setAdjustmentQuantity("");
  }

  function confirmAdjustment(e) {
    e.preventDefault();

    const amount = Number(adjustmentQuantity);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      toast.warning("Enter a valid quantity.");
      return;
    }

    stockMutation.mutate({
      id: adjustment.medicineId,
      action: adjustment.type,
      quantity: amount,
    });
  }

  const filteredInventory = useProductSearch(medicines, searchTerm);
  const { totalItems, totalUnits, lowStock, outOfStock } = metrics;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Inventory</h1>

        <p className="mt-2 text-gray-500">
          Monitor medicine brands and manage their stock levels.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Medicine Brands</p>
          <h2 className="mt-2 text-3xl font-bold text-gray-800">
            {totalItems}
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Units</p>
          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {totalUnits}
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Low Stock</p>
          <h2 className="mt-2 text-3xl font-bold text-orange-500">
            {lowStock}
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Out of Stock</p>
          <h2 className="mt-2 text-3xl font-bold text-red-600">{outOfStock}</h2>
        </div>
      </div>
      {hasMetricsError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {metricsError.response?.data?.message || metricsError.message}
        </p>
      )}

      {/* Add Stock Form */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-bold text-gray-800">Add New Stock</h2>

        {isLoadingMedicines ? (
          <p className="text-gray-500">Loading medicines...</p>
        ) : hasMedicineLoadError ? (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {medicineLoadError.response?.data?.message ||
              medicineLoadError.message}
          </p>
        ) : medicines.length === 0 ? (
          <p className="text-gray-500">
            Add medicines and their brands on the Medicines page first.
          </p>
        ) : (
          <form onSubmit={addStock} className="grid gap-4 md:grid-cols-3">
            <select
              value={selectedMedicine}
              onChange={(e) => setSelectedMedicine(e.target.value)}
              className="rounded-lg border p-3"
              required
            >
              <option value="">Select Medicine and Brand</option>

              {medicines.map((medicine) => (
                <option key={medicine.id} value={medicine.id}>
                  {medicine.name} — {medicine.brand || "No brand"}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Quantity to add"
              className="rounded-lg border p-3"
              required
            />

            <button
              type="submit"
              disabled={stockMutation.isPending}
              className="rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-60"
            >
              {stockMutation.isPending ? "Updating..." : "Add Stock"}
            </button>
          </form>
        )}
        {stockMutation.error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {stockMutation.error.response?.data?.message ||
              stockMutation.error.message}
          </p>
        )}
      </div>

      {/* Stock Overview */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <h2 className="text-xl font-bold text-gray-800">Stock Overview</h2>

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search medicine or brand..."
            className="rounded-lg border p-3 outline-none focus:border-green-600"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4">Medicine</th>
                <th className="p-4">Brand</th>
                <th className="p-4">Category</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {isLoadingMedicines ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    Loading inventory...
                  </td>
                </tr>
              ) : hasMedicineLoadError ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-red-600">
                    {medicineLoadError.response?.data?.message ||
                      medicineLoadError.message}
                  </td>
                </tr>
              ) : filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    {searchTerm
                      ? "No matching medicines found."
                      : "No inventory records found."}
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => {
                  const brand = item.brand || "-";

                  return (
                    <tr key={item.id} className="border-t">
                      <td className="p-4 font-medium">{item.name}</td>

                      <td className="p-4">{brand}</td>

                      <td className="p-4">{item.category}</td>

                      <td className="p-4 font-semibold">{item.quantity}</td>

                      <td className="p-4">
                        {item.quantity === 0 ? (
                          <span className="rounded-full bg-red-100 px-3 py-1 text-sm text-red-700">
                            Out of Stock
                          </span>
                        ) : item.quantity <= 10 ? (
                          <span className="rounded-full bg-orange-100 px-3 py-1 text-sm text-orange-700">
                            Low Stock
                          </span>
                        ) : (
                          <span className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-700">
                            In Stock
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        <button
                          onClick={() => openAdjustment(item, "add")}
                          disabled={stockMutation.isPending}
                          className="mr-3 font-semibold text-green-700 hover:text-green-900"
                        >
                          + Add
                        </button>

                        <button
                          onClick={() => openAdjustment(item, "remove")}
                          disabled={item.quantity === 0 || stockMutation.isPending}
                          className="font-semibold text-red-600 hover:text-red-800 disabled:opacity-40"
                        >
                          - Remove
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      {adjustment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-gray-800">
              {adjustment.type === "add" ? "Add Stock" : "Remove Stock"}
            </h2>

            <p className="mt-2 text-gray-500">Medicine: {adjustment.name}</p>

            <p className="text-gray-500">
              Brand: {adjustment.brand || "No brand"}
            </p>

            <form onSubmit={confirmAdjustment} className="mt-5 space-y-4">
              <input
                type="number"
                min="1"
                step="1"
                value={adjustmentQuantity}
                onChange={(e) => setAdjustmentQuantity(e.target.value)}
                placeholder="Enter quantity"
                className="w-full rounded-lg border p-3 outline-none focus:border-green-600"
                required
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setAdjustment(null)}
                  disabled={stockMutation.isPending}
                  className="flex-1 rounded-lg border p-3 font-semibold text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={stockMutation.isPending}
                  className={`flex-1 rounded-lg p-3 font-semibold text-white ${
                    adjustment.type === "add"
                      ? "bg-green-700 hover:bg-green-800"
                      : "bg-red-600 hover:bg-red-700"
                  } disabled:opacity-60`}
                >
                  {stockMutation.isPending ? "Updating..." : "Confirm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;
