
import { Link } from "react-router-dom";


function Dashboard() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Dashboard
        </h1>

        <p className="mt-2 text-gray-500">
          Welcome to your pharmacy management dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Link to="/medicines" className="block">
          <div className="min-h-48 rounded-2xl bg-green-100 p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800">
              Medicines
            </h2>
            <p className="mt-5 text-gray-600">
              View Medicine Records
            </p>
            <p className="mt-6 font-semibold text-gray-700">
              Click to explore →
            </p>
          </div>
        </Link>

        <Link to="/sales" className="block">
          <div className="min-h-48 rounded-2xl bg-orange-100 p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800">
              Sales
            </h2>
            <p className="mt-5 text-gray-600">
              View Sales Records
            </p>
            <p className="mt-6 font-semibold text-gray-700">
              Click to explore →
            </p>
          </div>
        </Link>

        <Link to="/inventory" className="block">
          <div className="min-h-48 rounded-2xl bg-yellow-100 p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800">
              Inventory
            </h2>
            <p className="mt-5 text-gray-600">
              View Stock Information
            </p>
            <p className="mt-6 font-semibold text-gray-700">
              Click to explore →
            </p>
          </div>
        </Link>

        <Link to="/expiry" className="block">
          <div className="min-h-48 rounded-2xl bg-purple-100 p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800">
              Expiry Tracker
            </h2>
            <p className="mt-5 text-gray-600">
              View Expiry Records
            </p>
            <p className="mt-6 font-semibold text-gray-700">
              Click to explore →
            </p>
          </div>
        </Link>
      </div>

    </div>
  );
}

export default Dashboard;
