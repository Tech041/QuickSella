import { listProducts } from "../product/product.repository";
import { listSales } from "../sales/sales.repository";
import { listExpenses } from "../expense/expense.repository";
import { listPurchases } from "../purchase/purchase.repository";

interface BestSellingMedicine {
  name: string;
  brand: string;
  quantity: number;
  revenue: number;
}

export async function getReportService() {
  const [sales, purchases, expenses, products] = await Promise.all([
    listSales(),
    listPurchases(),
    listExpenses(),
    listProducts(),
  ]);
  const productsById = new Map(
    products.map((product) => [product._id.toString(), product] as const),
  );
  const medicineSales = new Map<string, BestSellingMedicine>();
  let costOfGoodsSold = 0;
  let missingPurchasePrices = 0;
  let totalSales = 0;
  let totalCollected = 0;
  let outstandingBalance = 0;

  for (const sale of sales) {
    const saleTotal = Number(sale.total || 0);
    const saleBalance = Number(sale.outstandingBalance || 0);
    totalSales += saleTotal;
    totalCollected += saleTotal - saleBalance;
    outstandingBalance += saleBalance;

    for (const item of sale.items || []) {
      const quantity = Number(item.quantity || 0);
      const productId = String(item.productId);
      const product = productsById.get(productId);
      const name = item.name || product?.generic || "Unknown Medicine";
      const brand = item.brand || product?.brand || "No brand";
      const key = `${productId}-${name}-${brand}`;
      const current = medicineSales.get(key) ?? {
        name,
        brand,
        quantity: 0,
        revenue: 0,
      };
      current.quantity += quantity;
      current.revenue += Number(item.subtotal || 0);
      medicineSales.set(key, current);

      if (product && Number.isFinite(Number(product.purchasePrice))) {
        costOfGoodsSold += Number(product.purchasePrice) * quantity;
      } else {
        missingPurchasePrices += quantity;
      }
    }
  }

  const totalPurchases = purchases.reduce(
    (total, purchase) => total + Number(purchase.totalCost || 0),
    0,
  );
  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0,
  );
  const grossProfit = totalSales - costOfGoodsSold;
  const netProfit = grossProfit - totalExpenses;
  const bestSellingMedicines = [...medicineSales.values()].sort(
    (first, second) => second.quantity - first.quantity,
  );

  return {
    totalSales,
    totalCollected,
    outstandingBalance,
    totalPurchases,
    totalExpenses,
    costOfGoodsSold,
    grossProfit,
    netProfit,
    missingPurchasePrices,
    salesCount: sales.length,
    purchaseCount: purchases.length,
    expenseCount: expenses.length,
    bestSellingMedicines,
    recentPurchases: purchases.slice(0, 5),
  };
}
