import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { logoutUser } from "../service/auth.service";

function Navbar({ searchTerm, setSearchTerm }) {
  const location = useLocation();
  const navigate = useNavigate();
  const showSearchBar = ["/medicines"].includes(location.pathname);
  const role = useAuthStore((state) => state.role);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  async function handleLogout() {
    try {
      await logoutUser();
    } finally {
      clearAuth();
      navigate("/", { replace: true });
    }
  }

  return (
    <nav className="flex items-center justify-between bg-blue-400 px-6 py-4 shadow-sm">
      <div>
        <Link to={"/dashboard"} className="text-2xl font-bold">
          <span className="text-green-700">Quick</span>
          <span className="text-[#FFCBA4]">Sella</span>
        </Link>

        <p className="text-xs text-gray-600">Sales Management System</p>
      </div>

      {showSearchBar && (
        <div className="hidden md:block">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search medicines..."
            className="w-72 rounded-lg border border-gray-200 bg-white px-4 py-2 outline-none focus:border-green-600"
          />
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-white/60 bg-white/80 px-4 py-2 text-sm font-semibold text-red-700 shadow-sm transition hover:bg-white"
        >
          Logout
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-bold text-green-700">
            P
          </div>

          <div>
            <h2 className="text-sm font-semibold text-gray-800">Pharmacist</h2>

            <p className="text-xs text-gray-600">
              {role === "manager" ? "Manager" : "Administrator"}
            </p>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
