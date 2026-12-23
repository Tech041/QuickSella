import apiRequest from "../utils/apiRequest";

function normalizePurchase(purchase) {
  if (!purchase || typeof purchase !== "object") {
    throw new Error("The server returned an invalid purchase.");
  }
  const id = purchase._id ?? purchase.id;
  if (typeof id !== "string") {
    throw new Error("The server returned a purchase without an ID.");
  }
  return {
    ...purchase,
    id,
    purchaseDate:
      typeof purchase.purchaseDate === "string"
        ? purchase.purchaseDate.slice(0, 10)
        : "",
  };
}

export async function listPurchases() {
  const { data } = await apiRequest.get("/purchases");
  if (!Array.isArray(data.purchases)) {
    throw new Error("The server returned an invalid purchase list.");
  }
  return data.purchases.map(normalizePurchase);
}

export async function createPurchase(purchase) {
  const { data } = await apiRequest.post("/purchases", purchase);
  return { ...data, purchase: normalizePurchase(data.purchase) };
}

export async function updatePurchasePaymentStatus({ id, paymentStatus }) {
  const { data } = await apiRequest.patch(
    `/purchases/${encodeURIComponent(id)}/payment-status`,
    { paymentStatus },
  );
  return { ...data, purchase: normalizePurchase(data.purchase) };
}
