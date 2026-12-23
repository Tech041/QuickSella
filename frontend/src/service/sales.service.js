import apiRequest from "../utils/apiRequest";

function normalizeSale(sale) {
  if (!sale || typeof sale !== "object") {
    throw new Error("The server returned an invalid sale.");
  }
  const id = sale._id ?? sale.id;
  if (typeof id !== "string") {
    throw new Error("The server returned a sale without an ID.");
  }
  return { ...sale, id };
}

export async function listSales() {
  const { data } = await apiRequest.get("/sales");
  if (!Array.isArray(data.sales)) {
    throw new Error("The server returned an invalid sales list.");
  }
  return data.sales.map(normalizeSale);
}

export async function createSale(sale) {
  const { data } = await apiRequest.post("/sales", sale);
  return { ...data, sale: normalizeSale(data.sale) };
}

export async function markSaleAsPaid({ id, paymentMethod }) {
  const { data } = await apiRequest.patch(
    `/sales/${encodeURIComponent(id)}/pay`,
    { paymentMethod },
  );
  return { ...data, sale: normalizeSale(data.sale) };
}

export async function recordSalePayment({ id, amount, paymentMethod }) {
  const { data } = await apiRequest.post(
    `/sales/${encodeURIComponent(id)}/payments`,
    { amount, paymentMethod },
  );
  return { ...data, sale: normalizeSale(data.sale) };
}

export async function deleteSale(id) {
  const { data } = await apiRequest.delete(
    `/sales/${encodeURIComponent(id)}`,
  );
  return data;
}
