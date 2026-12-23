
import { useQuery } from "@tanstack/react-query";
import { getExpiryReport } from "../service/product.service";
import { useAuthStore } from "../store/useAuthStore";

function Expiry() {
  const token = useAuthStore((state) => state.token);
  const {
    data: report = {
      items: [],
      metrics: { expired: 0, expiringSoon: 0, safe: 0 },
    },
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["expiryReport"],
    queryFn: getExpiryReport,
    enabled: Boolean(token),
  });
  const { items: stockItems, metrics } = report;

  function getStatusStyle(status) {
    if (status === "Expired") {
      return "bg-red-100 text-red-700";
    }

    if (status === "Expiring Soon") {
      return "bg-orange-100 text-orange-700";
    }

    if (status === "Safe") {
      return "bg-green-100 text-green-700";
    }

    return "bg-gray-100 text-gray-600";
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Expiry Tracker
        </h1>

        <p className="mt-2 text-gray-500">
          Monitor medicine expiry dates and identify stock that needs attention.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Expired Medicines</p>
          <h2 className="mt-2 text-3xl font-bold text-red-600">
            {metrics.expired}
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Expiring Within 30 Days</p>
          <h2 className="mt-2 text-3xl font-bold text-orange-500">
            {metrics.expiringSoon}
          </h2>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Safe Medicines</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {metrics.safe}
          </h2>
        </div>
      </div>

      {/* Expiry Table */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="p-5">
          <h2 className="text-xl font-bold text-gray-800">
            Medicine Expiry Details
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Medicines currently available in inventory.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4">Medicine</th>
                <th className="p-4">Brand</th>
                <th className="p-4">Strength</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Expiry Date</th>
                <th className="p-4">Time Remaining</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {isPending ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-500">
                    Loading expiry report...
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-red-600">
                    {error.response?.data?.message || error.message}
                  </td>
                </tr>
              ) : stockItems.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="p-8 text-center text-gray-500"
                  >
                    No medicines currently in inventory.
                  </td>
                </tr>
              ) : (
                stockItems.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t"
                  >
                    <td className="p-4 font-medium text-gray-800">
                      {item.name}
                    </td>

                    <td className="p-4 text-gray-600">
                      {item.brand}
                    </td>

                    <td className="p-4 text-gray-600">
                      {item.strength || "—"}
                    </td>

                    <td className="p-4 text-gray-600">
                      {item.quantity}
                    </td>

                    <td className="whitespace-nowrap p-4 text-gray-600">
                      {item.expiryDate
                        ? item.expiryDate.slice(0, 10)
                        : "Not recorded"}
                    </td>

                    <td className="p-4 text-gray-600">
                      {item.daysLeft === null
                        ? "—"
                        : item.daysLeft < 0
                          ? `${Math.abs(item.daysLeft)} days ago`
                          : item.daysLeft === 0
                            ? "Expires today"
                            : `${item.daysLeft} days`}
                    </td>

                    <td className="p-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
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

export default Expiry;
