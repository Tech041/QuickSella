import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

const menuItems = [
  { name: "Dashboard", path: "/dashboard" },
  { name: "Administration", path: "/administration" },
  { name: "Medicines", path: "/medicines" },
  { name: "Inventory", path: "/inventory" },
  { name: "Sales", path: "/sales" },
  { name: "Expiry Tracker", path: "/expiry" },
  { name: "Customers", path: "/customers" },
  { name: "Suppliers", path: "/suppliers" },
  { name: "Purchase Records", path: "/purchase-records" },
  { name: "Expenses", path: "/expenses" },
  { name: "Reports", path: "/reports" },
  { name: "Settings", path: "/settings" },
];

function Sidebar() {
  const location = useLocation();
  const role = useAuthStore((state) => state.role);
  const hiddenPath = [
    "/settings",
    "/reports",
    "/purchase-records",
    "/expenses",
    "/suppliers",
    "/administration",
  ];

  return (
    <aside className="min-h-screen w-64 shrink-0 bg-green-900 p-5 text-white">
      <h2 className="mb-8 text-xl font-bold">Menu</h2>

      <nav className="space-y-2">
        {menuItems
          .filter(
            (item) => role !== "manager" || !hiddenPath.includes(item.path),
          )
          .map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path === "/expiry" &&
                location.pathname === "/expiry-tracker");

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`block rounded-lg px-4 py-3 transition hover:bg-green-700 ${
                  isActive ? "bg-green-700 font-semibold" : ""
                }`}
              >
                {item.name}
              </Link>
            );
          })}
      </nav>
    </aside>
  );
}

export default Sidebar;
