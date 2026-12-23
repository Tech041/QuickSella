
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createSupplier,
  deleteSupplier as deleteSupplierRequest,
  listSuppliers,
  updateSupplier,
} from "../service/supplier.service";
import { useAuthStore } from "../store/useAuthStore";

function Suppliers() {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });

  const {
    data: suppliers = [],
    isPending: isLoadingSuppliers,
    isError: hasSupplierLoadError,
    error: supplierLoadError,
  } = useQuery({
    queryKey: ["suppliers"],
    queryFn: listSuppliers,
    enabled: Boolean(token),
  });
  const invalidateSuppliers = () =>
    queryClient.invalidateQueries({ queryKey: ["suppliers"] });
  const createMutation = useMutation({
    mutationFn: createSupplier,
    onSuccess: async (result) => {
      await invalidateSuppliers();
      resetForm();
      toast.success(result.message || "Supplier created successfully.");
    },
  });
  const updateMutation = useMutation({
    mutationFn: updateSupplier,
    onSuccess: async (result) => {
      await invalidateSuppliers();
      resetForm();
      toast.success(result.message || "Supplier updated successfully.");
    },
  });
  const deleteMutation = useMutation({
    mutationFn: deleteSupplierRequest,
    onSuccess: async (result) => {
      await invalidateSuppliers();
      toast.success(result.message || "Supplier deleted successfully.");
    },
  });
  const isMutating =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;
  const mutationError =
    createMutation.error || updateMutation.error || deleteMutation.error;

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  function resetForm() {
    setFormData({
      name: "",
      phone: "",
      email: "",
      address: "",
    });

    setEditingId(null);
    setShowForm(false);
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (editingId !== null) {
      updateMutation.mutate({ id: editingId, supplier: formData });
    } else {
      createMutation.mutate(formData);
    }
  }

  function editSupplier(supplier) {
    setFormData({
      name: supplier.name,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
    });

    setEditingId(supplier.id);
    setShowForm(true);
  }

  function deleteSupplier(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this supplier?"
    );

    if (!confirmDelete) return;

    deleteMutation.mutate(id);
  }

  const filteredSuppliers = suppliers.filter((supplier) =>
    `${supplier.name} ${supplier.phone} ${supplier.email} ${supplier.address}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Suppliers
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your pharmacy suppliers and their contact details.
          </p>
        </div>

        <button
          type="button"
          disabled={isMutating}
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setShowForm(true);
            }
          }}
          className="rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-60"
        >
          {showForm ? "Close Form" : "+ Add Supplier"}
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Suppliers</p>

          <h2 className="mt-2 text-3xl font-bold text-green-700">
            {suppliers.length}
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Matching Suppliers</p>

          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {filteredSuppliers.length}
          </h2>
        </div>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl bg-white p-6 shadow-sm"
        >
          <h2 className="text-xl font-bold text-gray-800">
            {editingId !== null ? "Edit Supplier" : "Add New Supplier"}
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Supplier Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter supplier name"
                className="w-full rounded-lg border p-3 outline-none focus:border-green-600"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                className="w-full rounded-lg border p-3 outline-none focus:border-green-600"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
                className="w-full rounded-lg border p-3 outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600">
                Address
              </label>

              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter supplier address"
                className="w-full rounded-lg border p-3 outline-none focus:border-green-600"
                required
              />
            </div>
          </div>

          {mutationError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {mutationError.response?.data?.message || mutationError.message}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isMutating}
              className="rounded-lg bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-60"
            >
              {isMutating
                ? "Saving..."
                : editingId !== null
                  ? "Update Supplier"
                  : "Save Supplier"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              disabled={isMutating}
              className="rounded-lg border px-6 py-3 font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Supplier List */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <h2 className="text-xl font-bold text-gray-800">
            Supplier Directory
          </h2>

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search suppliers..."
            className="rounded-lg border p-3 outline-none focus:border-green-600"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4">Supplier Name</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Email</th>
                <th className="p-4">Address</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {isLoadingSuppliers ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">
                    Loading suppliers...
                  </td>
                </tr>
              ) : hasSupplierLoadError ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-red-600">
                    {supplierLoadError.response?.data?.message ||
                      supplierLoadError.message}
                  </td>
                </tr>
              ) : filteredSuppliers.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="p-8 text-center text-gray-500"
                  >
                    {searchTerm
                      ? "No matching suppliers found."
                      : "No suppliers added yet."}
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id} className="border-t">
                    <td className="p-4 font-semibold text-gray-800">
                      {supplier.name}
                    </td>

                    <td className="whitespace-nowrap p-4">
                      {supplier.phone}
                    </td>

                    <td className="p-4">
                      {supplier.email || "-"}
                    </td>

                    <td className="p-4">
                      {supplier.address}
                    </td>

                    <td className="whitespace-nowrap p-4">
                      <button
                        onClick={() => editSupplier(supplier)}
                        disabled={isMutating}
                        className="mr-3 font-semibold text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteSupplier(supplier.id)}
                        disabled={isMutating}
                        className="font-semibold text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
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

export default Suppliers;
