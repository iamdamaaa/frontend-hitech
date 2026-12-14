import React, { useCallback, useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router";
import { api } from "@/lib/api";
import { getCurrentUser } from "@/service/authService";

import UserLayout from "./layout/UserLayout.jsx";
import Home from "./pages/user/Home.jsx";
import UmkmMarket from "./pages/user/UmkmMarket";
import NotFound from "./pages/user/NotFound";
import SignIn from "./pages/user/SignIn";
import Register from "./pages/user/Register";
import Dashboard from "./pages/user/Dashborad";

import MarketingAcquisitionGrowth from "./pages/user/feature/MarketingAcquisitionGrowth";
import SalesCRM from "./pages/user/feature/SalesCRM";
import OperationProductivity from "./pages/user/feature/OperationProductivity";
import FinanceAccounting from "./pages/user/feature/FinanceAccounting";
import HumanResourceInformationSystem from "./pages/user/feature/HumanResourceInformationSystem";
import BusinessIntelligeceAI from "./pages/user/feature/BusinessIntelligenceAI";
import CusomAndEnterpriseService from "./pages/user/feature/CustomAndService";

// App menjadi satu-satunya pemilik state katalog produk.
function ProtectedRoute({ children }) {
  const location = useLocation();
  const [authStatus, setAuthStatus] = useState("loading");

  useEffect(() => {
    let isMounted = true;

    async function verifySession() {
      try {
        const user = await getCurrentUser();
        if (!isMounted) return;
        setAuthStatus(user ? "authenticated" : "unauthenticated");
      } catch {
        if (!isMounted) return;
        setAuthStatus("unauthenticated");
      }
    }

    verifySession();

    return () => {
      isMounted = false;
    };
  }, [location.pathname]);

  if (authStatus === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#EFE8DD] font-bold text-[#303841]">
        Memeriksa sesi...
      </div>
    );
  }

  if (authStatus === "unauthenticated") {
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  return children;
}

function App() {
  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");

  const fetchProducts = useCallback(async (signal) => {
    setIsLoadingProducts(true);
    setProductError("");

    try {
      const response = await api.get("/api/products", { signal });
      const payload = response.data;

      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.products)
            ? payload.products
            : [];

      setProducts(list);
      return list;
    } catch (err) {
      if (signal?.aborted) return [];

      const message =
        err.response?.data?.message ||
        err.message ||
        "Gagal mengambil daftar produk dari server.";

      setProductError(message);
      throw err;
    } finally {
      if (!signal?.aborted) {
        setIsLoadingProducts(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchProducts(controller.signal).catch(() => {
      // Error sudah disimpan ke productError untuk ditampilkan oleh halaman.
    });

    return () => controller.abort();
  }, [fetchProducts]);

  const handleRefreshProducts = useCallback(async () => {
    try {
      await fetchProducts();
      return true;
    } catch {
      return false;
    }
  }, [fetchProducts]);

  return (
    <Routes>
      <Route element={<UserLayout />}>
        <Route path="/" element={<Home />} />

        <Route
          path="/umkm-market"
          element={
            <UmkmMarket
              products={products}
              isLoading={isLoadingProducts}
              error={productError}
              onRetry={handleRefreshProducts}
            />
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard
                products={products}
                setProducts={setProducts}
                isLoadingProducts={isLoadingProducts}
                fetchError={productError}
                onRefreshProducts={handleRefreshProducts}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/feature/marketing-acquisition-growth"
          element={<MarketingAcquisitionGrowth />}
        />
        <Route path="/feature/sales-crm" element={<SalesCRM />} />
        <Route
          path="/feature/operation-productivity"
          element={<OperationProductivity />}
        />
        <Route
          path="/feature/finance-accounting"
          element={<FinanceAccounting />}
        />
        <Route
          path="/feature/human-resource-information-system"
          element={<HumanResourceInformationSystem />}
        />
        <Route
          path="/feature/business-intelligence-ai"
          element={<BusinessIntelligeceAI />}
        />
        <Route
          path="/feature/custom-and-enterprise-service"
          element={<CusomAndEnterpriseService />}
        />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
