import { useQuery } from "@tanstack/react-query";
import { getReport } from "../service/report.service";
import { useAuthStore } from "../store/useAuthStore";

function formatMoney(amount) {
  return `₦${Number(amount || 0).toLocaleString()}`;
}

function getErrorMessage(error) {
  return error?.response?.data?.message || error?.message;
}

function Reports() {
  const token = useAuthStore((state) => state.token);
  const reportQuery = useQuery({
    queryKey: ["reports"],
    queryFn: getReport,
    enabled: Boolean(token),
  });
  const report = reportQuery.data ?? {};
  const {
    totalSales = 0,
    totalCollected = 0,
    outstandingBalance = 0,
    totalPurchases = 0,
    totalExpenses = 0,
    costOfGoodsSold = 0,
    grossProfit = 0,
    netProfit = 0,
    missingPurchasePrices = 0,
    salesCount = 0,
    purchaseCount = 0,
    expenseCount = 0,
    bestSellingMedicines = [],
    recentPurchases = [],
  } = report;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Reports</h1>
        <p className="mt-2 text-gray-500">
          View your pharmacy sales, purchases, expenses and estimated profit.
        </p>
      </div>

      {reportQuery.isPending ? (
        <p className="rounded-xl bg-white p-6 text-gray-500 shadow-sm">
          Loading reports...
        </p>
      ) : reportQuery.isError ? (
        <p className="rounded-lg bg-red-50 p-4 text-red-700">
          {getErrorMessage(reportQuery.error)}
        </p>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Total Sales</p>
              <h2 className="mt-2 text-2xl font-bold text-blue-700">
                {formatMoney(totalSales)}
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                {salesCount} sales recorded
              </p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Total Collected</p>
              <h2 className="mt-2 text-2xl font-bold text-green-700">
                {formatMoney(totalCollected)}
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Money received from customers
              </p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Outstanding Balances</p>
              <h2 className="mt-2 text-2xl font-bold text-red-600">
                {formatMoney(outstandingBalance)}
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Money customers still owe
              </p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Total Purchases</p>
              <h2 className="mt-2 text-2xl font-bold text-purple-700">
                {formatMoney(totalPurchases)}
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                {purchaseCount} purchase records
              </p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Total Expenses</p>
              <h2 className="mt-2 text-2xl font-bold text-orange-600">
                {formatMoney(totalExpenses)}
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                {expenseCount} expenses recorded
              </p>
            </div>
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Estimated Net Profit</p>
              <h2
                className={`mt-2 text-2xl font-bold ${
                  netProfit >= 0 ? "text-green-700" : "text-red-600"
                }`}
              >
                {formatMoney(netProfit)}
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                After estimated medicine costs and expenses
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-800">
              Profit Breakdown
            </h2>
            <div className="mt-5 space-y-4">
              <div className="flex justify-between border-b pb-3">
                <span className="text-gray-600">Total Sales</span>
                <span className="font-semibold">{formatMoney(totalSales)}</span>
              </div>
              <div className="flex justify-between border-b pb-3">
                <span className="text-gray-600">
                  Estimated Cost of Medicines Sold
                </span>
                <span className="font-semibold text-red-600">
                  - {formatMoney(costOfGoodsSold)}
                </span>
              </div>
              <div className="flex justify-between border-b pb-3">
                <span className="font-semibold text-gray-700">
                  Estimated Gross Profit
                </span>
                <span className="font-bold">{formatMoney(grossProfit)}</span>
              </div>
              <div className="flex justify-between border-b pb-3">
                <span className="text-gray-600">Operating Expenses</span>
                <span className="font-semibold text-red-600">
                  - {formatMoney(totalExpenses)}
                </span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="text-lg font-bold text-gray-800">
                  Estimated Net Profit
                </span>
                <span
                  className={`text-lg font-bold ${
                    netProfit >= 0 ? "text-green-700" : "text-red-600"
                  }`}
                >
                  {formatMoney(netProfit)}
                </span>
              </div>
            </div>
            <p className="mt-4 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
              Profit is estimated using current product purchase prices. If a
              purchase price changes or a product is removed, older sales
              estimates may change.
            </p>
            {missingPurchasePrices > 0 && (
              <p className="mt-3 text-sm text-orange-700">
                {missingPurchasePrices} sold units have no matching product
                purchase price and are excluded from this estimate.
              </p>
            )}
          </div>

          <div className="overflow-hidden rounded-xl bg-white shadow-sm">
            <div className="p-5">
              <h2 className="text-xl font-bold text-gray-800">
                Best-Selling Medicines
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Medicines ranked by total quantity sold.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-100 text-gray-600">
                  <tr>
                    <th className="p-4">Medicine</th>
                    <th className="p-4">Brand</th>
                    <th className="p-4">Quantity Sold</th>
                    <th className="p-4">Sales Value</th>
                  </tr>
                </thead>
                <tbody>
                  {bestSellingMedicines.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="p-8 text-center text-gray-500">
                        No medicine sales recorded yet.
                      </td>
                    </tr>
                  ) : (
                    bestSellingMedicines.map((item, index) => (
                      <tr
                        key={`${item.name}-${item.brand}-${index}`}
                        className="border-t"
                      >
                        <td className="p-4 font-medium">{item.name}</td>
                        <td className="p-4">{item.brand}</td>
                        <td className="p-4">{item.quantity}</td>
                        <td className="p-4 font-semibold">
                          {formatMoney(item.revenue)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl bg-white shadow-sm">
            <div className="p-5">
              <h2 className="text-xl font-bold text-gray-800">
                Recent Purchases
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-100 text-gray-600">
                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">Supplier</th>
                    <th className="p-4">Invoice</th>
                    <th className="p-4">Total Cost</th>
                    <th className="p-4">Payment Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPurchases.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-gray-500">
                        No purchases recorded yet.
                      </td>
                    </tr>
                  ) : (
                    recentPurchases.map((purchase) => (
                      <tr key={purchase.id} className="border-t">
                        <td className="p-4">{purchase.purchaseDate}</td>
                        <td className="p-4">{purchase.supplierName}</td>
                        <td className="p-4">{purchase.invoiceNumber}</td>
                        <td className="p-4 font-semibold">
                          {formatMoney(purchase.totalCost)}
                        </td>
                        <td className="p-4">{purchase.paymentStatus}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;
