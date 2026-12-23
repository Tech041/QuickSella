import apiRequest from "../utils/apiRequest";

export async function getReport() {
  const { data } = await apiRequest.get("/reports");
  if (!data.report || !Array.isArray(data.report.bestSellingMedicines) ||
      !Array.isArray(data.report.recentPurchases)) {
    throw new Error("The server returned an invalid report.");
  }
  return {
    ...data.report,
    recentPurchases: data.report.recentPurchases.map((purchase) => ({
      ...purchase,
      id: purchase._id ?? purchase.id,
      purchaseDate:
        typeof purchase.purchaseDate === "string"
          ? purchase.purchaseDate.slice(0, 10)
          : "",
    })),
  };
}
