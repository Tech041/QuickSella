import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useProductSearch } from "../hooks/useProductSearch";
import {
  createProduct,
  deleteProduct,
  listProducts,
  updateProduct,
} from "../service/product.service";
import { productSchema } from "../schema/product";
import { useAuthStore } from "../store/useAuthStore";

const defaultValues = {
  name: "",
  category: "",
  brand: "",
  strength: "",
  type: "",
  purchasePrice: "",
  sellingPrice: "",
  expiryDate: "",
  quantity: 0,
};

function Medicines({ searchTerm }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    mode: "onChange",
    defaultValues,
  });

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

  const createProductMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["products"] }),
        queryClient.invalidateQueries({ queryKey: ["inventoryMetrics"] }),
        queryClient.invalidateQueries({ queryKey: ["expiryReport"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
      ]);
      reset(defaultValues);
      setEditingId(null);
      setShowForm(false);
      toast.success(result.message || "Medicine created successfully.");
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: updateProduct,
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["products"] }),
        queryClient.invalidateQueries({ queryKey: ["inventoryMetrics"] }),
        queryClient.invalidateQueries({ queryKey: ["expiryReport"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
      ]);
      reset(defaultValues);
      setEditingId(null);
      setShowForm(false);
      toast.success(result.message || "Medicine updated successfully.");
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: async (result, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["products"] }),
        queryClient.invalidateQueries({ queryKey: ["inventoryMetrics"] }),
        queryClient.invalidateQueries({ queryKey: ["expiryReport"] }),
        queryClient.invalidateQueries({ queryKey: ["reports"] }),
      ]);
      if (editingId === id) {
        reset(defaultValues);
        setEditingId(null);
        setShowForm(false);
      }
      toast.success(result.message || "Medicine deleted successfully.");
    },
  });

  const filteredMedicines = useProductSearch(medicines, searchTerm || "");

  function closeForm() {
    reset(defaultValues);
    setEditingId(null);
    setShowForm(false);
  }

  function onSubmit(values) {
    const product = {
      ...values,
      purchasePrice: Number(values.purchasePrice),
      sellingPrice: Number(values.sellingPrice),
      quantity: Number(values.quantity),
    };

    if (editingId) {
      updateProductMutation.mutate({ id: editingId, product });
    } else {
      createProductMutation.mutate(product);
    }
  }

  function editMedicine(medicine) {
    reset({
      name: medicine.name,
      category: medicine.category,
      brand: medicine.brand,
      strength: medicine.strength,
      type: medicine.type,
      purchasePrice: Number(medicine.purchasePrice),
      sellingPrice: Number(medicine.sellingPrice),
      expiryDate: medicine.expiryDate,
      quantity: Number(medicine.quantity),
    });
    setEditingId(medicine.id);
    setShowForm(true);
  }

  function handleDelete(medicine) {
    if (window.confirm(`Are you sure you want to delete ${medicine.name}?`)) {
      deleteProductMutation.mutate(medicine.id);
    }
  }

  const mutationError =
    createProductMutation.error ||
    updateProductMutation.error ||
    deleteProductMutation.error;
  const isMutating =
    createProductMutation.isPending ||
    updateProductMutation.isPending ||
    deleteProductMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Medicines</h1>
          <p className="mt-2 text-gray-500">
            Manage your pharmacy medicine catalogue.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (showForm ? closeForm() : setShowForm(true))}
          className="rounded-lg bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800"
        >
          {showForm ? "Close Form" : "+ Add Medicine"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="grid gap-4 rounded-xl bg-white p-6 shadow-sm md:grid-cols-2"
        >
          <FormField
            id="product-name"
            label="Medicine name"
            error={errors.name?.message}
            {...register("name")}
          />
          <FormField
            id="product-category"
            label="Category"
            error={errors.category?.message}
            {...register("category")}
          />
          <FormField
            id="product-brand"
            label="Brand"
            error={errors.brand?.message}
            {...register("brand")}
          />
          <FormField
            id="product-strength"
            label="Strength (e.g. 500mg)"
            error={errors.strength?.message}
            {...register("strength")}
          />
          <FormField
            id="product-form"
            label="Dosage form (e.g. Tablet)"
            error={errors.type?.message}
            {...register("type")}
          />
          <FormField
            id="product-purchase-price"
            label="Purchase price (₦)"
            type="number"
            min="0"
            step="0.01"
            error={errors.purchasePrice?.message}
            {...register("purchasePrice", { valueAsNumber: true })}
          />
          <FormField
            id="product-selling-price"
            label="Selling price (₦)"
            type="number"
            min="0"
            step="0.01"
            error={errors.sellingPrice?.message}
            {...register("sellingPrice", { valueAsNumber: true })}
          />
          <FormField
            id="product-quantity"
            label="Quantity"
            type="number"
            min="0"
            step="1"
            error={errors.quantity?.message}
            {...register("quantity", { valueAsNumber: true })}
          />
          <FormField
            id="product-expiry"
            label="Expiry date"
            type="date"
            error={errors.expiryDate?.message}
            {...register("expiryDate")}
          />

          {mutationError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600 md:col-span-2">
              {mutationError.response?.data?.message || mutationError.message}
            </p>
          )}

          <button
            type="submit"
            disabled={isMutating}
            className="rounded-lg bg-green-700 p-3 font-semibold text-white transition hover:bg-green-800 disabled:opacity-60 md:col-span-2"
          >
            {isMutating
              ? "Saving..."
              : editingId
                ? "Update Medicine"
                : "Save Medicine"}
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        {isLoadingMedicines ? (
          <p className="p-8 text-center text-gray-500">Loading medicines...</p>
        ) : hasMedicineLoadError ? (
          <p className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {medicineLoadError.response?.data?.message ||
              medicineLoadError.message}
          </p>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4">Medicine</th>
                <th className="p-4">Category</th>
                <th className="p-4">Brand</th>
                <th className="p-4">Strength</th>
                <th className="p-4">Form</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Purchase Price</th>
                <th className="p-4">Selling Price</th>
                <th className="p-4">Expiry Date</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredMedicines.length === 0 ? (
                <tr>
                  <td colSpan="10" className="p-8 text-center text-gray-500">
                    {searchTerm
                      ? "No matching medicines found."
                      : "No medicines added yet."}
                  </td>
                </tr>
              ) : (
                filteredMedicines.map((medicine) => (
                  <tr key={medicine.id} className="border-t">
                    <td className="p-4 font-medium">{medicine.name}</td>
                    <td className="p-4">{medicine.category}</td>
                    <td className="p-4">{medicine.brand}</td>
                    <td className="p-4">{medicine.strength}</td>
                    <td className="p-4">{medicine.type}</td>
                    <td className="p-4">{medicine.quantity}</td>
                    <td className="p-4">
                      ₦{Number(medicine.purchasePrice).toLocaleString()}
                    </td>
                    <td className="p-4">
                      ₦{Number(medicine.sellingPrice).toLocaleString()}
                    </td>
                    <td className="p-4">{medicine.expiryDate}</td>
                    <td className="whitespace-nowrap p-4">
                      <button
                        type="button"
                        onClick={() => editMedicine(medicine)}
                        className="mr-3 font-semibold text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(medicine)}
                        disabled={deleteProductMutation.isPending}
                        className="font-semibold text-red-600 hover:text-red-800 disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function FormField({ id, label, error, type = "text", ...inputProps }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-gray-600">
        {label}
      </label>
      <input
        id={id}
        type={type}
        {...inputProps}
        className="w-full rounded-lg border p-3 outline-none focus:border-green-600"
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export default Medicines;
