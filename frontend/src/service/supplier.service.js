import apiRequest from "../utils/apiRequest";

function normalizeSupplier(supplier) {
  if (!supplier || typeof supplier !== "object") {
    throw new Error("The server returned an invalid supplier.");
  }
  const id = supplier._id ?? supplier.id;
  if (typeof id !== "string") {
    throw new Error("The server returned a supplier without an ID.");
  }
  return { ...supplier, id };
}

export async function listSuppliers() {
  const { data } = await apiRequest.get("/suppliers");
  if (!Array.isArray(data.suppliers)) {
    throw new Error("The server returned an invalid supplier list.");
  }
  return data.suppliers.map(normalizeSupplier);
}

export async function createSupplier(supplier) {
  const { data } = await apiRequest.post("/suppliers", supplier);
  return { ...data, supplier: normalizeSupplier(data.supplier) };
}

export async function updateSupplier({ id, supplier }) {
  const { data } = await apiRequest.patch(
    `/suppliers/${encodeURIComponent(id)}`,
    supplier,
  );
  return { ...data, supplier: normalizeSupplier(data.supplier) };
}

export async function deleteSupplier(id) {
  const { data } = await apiRequest.delete(
    `/suppliers/${encodeURIComponent(id)}`,
  );
  return data;
}
