// ============================================================
// Routage principal + protection par rôle
// ============================================================
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import ProtectedRoute from "../components/layout/ProtectedRoute";
import AppShell from "../components/layout/AppShell";

import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Products from "../pages/Products";
import ProductFormPage from "../pages/ProductFormPage";
import ProductDetail from "../pages/ProductDetail";
import CategoriesSuppliers from "../pages/CategoriesSuppliers";
import StockMovements from "../pages/StockMovements";
import AuditLog from "../pages/AuditLog";
import Reports from "../pages/Reports";
import Users from "../pages/Users";
import AlertsCenter from "../pages/AlertsCenter";
import Settings from "../pages/Settings";

export default function AppRoutes() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-text-secondary font-body">
        Chargement…
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<ProductFormPage />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="products/:id/edit" element={<ProductFormPage />} />
        <Route path="categories-suppliers" element={<CategoriesSuppliers />} />
        <Route path="stock-movements" element={<StockMovements />} />
        <Route path="audit-log" element={<AuditLog />} />
        <Route path="reports" element={<Reports />} />
        <Route path="users" element={<Users />} />
        <Route path="alerts" element={<AlertsCenter />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
