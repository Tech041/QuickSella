import { lazy, Suspense, useState } from "react";
import { Toaster } from "sonner";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";

const Home = lazy(() => import("./pages/HomePage"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Medicines = lazy(() => import("./pages/Medicines"));
const Inventory = lazy(() => import("./pages/Inventory"));
const Sales = lazy(() => import("./pages/Sales"));
const Expiry = lazy(() => import("./pages/Expiry"));
const Suppliers = lazy(() => import("./pages/Suppliers"));
const PurchaseRecords = lazy(() => import("./pages/PurchaseRecord"));
const Customers = lazy(() => import("./pages/Customers"));
const Expenses = lazy(() => import("./pages/Expenses"));
const Reports = lazy(() => import("./pages/Reports"));
const Setting = lazy(() => import("./pages/Setting"));
const Administration = lazy(() => import("./pages/Administration"));
const AddManager = lazy(() => import("./pages/AddManager"));
const ManagerLogin = lazy(() => import("./pages/ManagerLogin"));
const ManagerDashboard = lazy(() => import("./pages/ManagerDashboard"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));

function PageLoader() {
  return (
    <div className="flex min-h-40 items-center justify-center">
      <span className="text-sm text-gray-500">Loading...</span>
    </div>
  );
}

function MainLayout() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 p-6">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/medicines"
              element={<Medicines searchTerm={searchTerm} />}
            />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/expiry" element={<Expiry />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/purchase-records" element={<PurchaseRecords />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Setting />} />
            <Route path="/administration" element={<Administration />} />
            <Route path="/add-manager" element={<AddManager />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Toaster richColors position="top-right" />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          />
          <Route path="/manager-login" element={<ManagerLogin />} />
          <Route path="/manager-dashboard" element={<ManagerDashboard />} />
          <Route path="/admin-login" element={<AdminLogin />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
