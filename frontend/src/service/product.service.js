import apiRequest from "../utils/apiRequest";

function normalizeProduct(product) {
  if (!product || typeof product !== "object") {
    throw new Error("The server returned an invalid product.");
  }

  const id = product._id ?? product.id;
  if (typeof id !== "string") {
    throw new Error("The server returned a product without an ID.");
  }

  return {
    ...product,
    id,
    name: product.generic,
    type: product.form,
    expiryDate:
      typeof product.expiryDate === "string"
        ? product.expiryDate.slice(0, 10)
        : "",
  };
}

function toApiProduct(product) {
  const { name, type, ...fields } = product;
  return {
    ...fields,
    generic: name,
    form: type,
  };
}

export async function listProducts() {
  const { data } = await apiRequest.get("/products");
  if (!Array.isArray(data.products)) {
    throw new Error("The server returned an invalid product list.");
  }
  return data.products.map(normalizeProduct);
}

export async function getInventoryMetrics() {
  const { data } = await apiRequest.get("/products/inventory/metrics");
  if (!data.metrics || typeof data.metrics !== "object") {
    throw new Error("The server returned invalid inventory metrics.");
  }
  return data.metrics;
}

export async function getExpiryReport() {
  const { data } = await apiRequest.get("/products/expiry");
  if (!Array.isArray(data.items) || !data.metrics) {
    throw new Error("The server returned an invalid expiry report.");
  }
  return { items: data.items, metrics: data.metrics };
}

export async function adjustProductStock({ id, action, quantity }) {
  const { data } = await apiRequest.patch(
    `/products/${encodeURIComponent(id)}/stock`,
    { action, quantity },
  );
  return data;
}

export async function createProduct(product) {
  const { data } = await apiRequest.post("/products", toApiProduct(product));
  return data;
}

export async function updateProduct({ id, product }) {
  const { data } = await apiRequest.patch(
    `/products/${encodeURIComponent(id)}`,
    toApiProduct(product),
  );
  return data;
}

export async function deleteProduct(id) {
  const { data } = await apiRequest.delete(
    `/products/${encodeURIComponent(id)}`,
  );
  return data;
}