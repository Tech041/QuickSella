import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

function ManagerDashboard() {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (!token) {
      navigate("/manager-login", { replace: true });
    }
  }, [token, navigate]);

  function handleLogout() {
    localStorage.removeItem("pharmaflow_current_manager");
    localStorage.removeItem("pharmaflow_manager_session");
    localStorage.removeItem("pharmaflow_logged_in_manager");

    window.dispatchEvent(new Event("pharmaflow-auth-changed"));

    navigate("/manager-login", { replace: true });
  }

  const sections = [
    {
      title: "Medicines",
      description: "View and manage medicine records.",
      icon: "💊",
      path: "/medicines",
    },
    {
      title: "Inventory",
      description: "Check pharmacy stock records.",
      icon: "📦",
      path: "/inventory",
    },
    {
      title: "Sales",
      description: "View and record pharmacy sales.",
      icon: "💰",
      path: "/sales",
    },
    {
      title: "Expiry Records",
      description: "Record and review medicine expiry information.",
      icon: "🧾",
      path: "/expiry",
    },
    {
      title: "Customer Records",
      description: "Record and review customer information.",
      icon: "🧾",
      path: "/customers",
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-950 via-blue-800 to-cyan-700 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-cyan-200">
              PharmaFlow
            </p>

            <h1 className="text-3xl font-bold text-white md:text-4xl">
              Manager Dashboard
            </h1>

            <p className="mt-3 text-blue-100">
              Welcome Manager! Manage your pharmacy operations here.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-xl bg-red-500 px-6 py-3 font-semibold text-white shadow-lg transition hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((section) => (
            <div
              key={section.title}
              className="rounded-2xl border border-white/30 bg-white p-6 shadow-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-3xl">
                {section.icon}
              </div>

              <h2 className="text-xl font-bold text-gray-800">
                {section.title}
              </h2>

              <p className="mt-3 min-h-12 text-sm leading-6 text-gray-500">
                {section.description}
              </p>

              <button
                onClick={() => navigate(section.path)}
                className="mt-5 w-full rounded-xl bg-green-700 px-4 py-3 font-semibold text-white transition hover:bg-green-800"
              >
                Open {section.title}
              </button>
            </div>
          ))}
        </div>

        <p className="mt-12 text-center text-sm text-blue-100">
          PharmaFlow Pharmacy Management System
        </p>
      </div>
    </div>
  );
}

export default ManagerDashboard;
