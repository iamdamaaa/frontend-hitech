import React, { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router";
import { api } from "@/lib/api";
import { getCurrentUser } from "@/service/authService";

import UserLayout from "./layout/UserLayout.jsx";
import Home from "./pages/user/Home.jsx";

export const loadUmkmMarket = () => import("./pages/user/UmkmMarket");
const UmkmMarket = lazy(loadUmkmMarket);

const Dashboard = lazy(() => import("./pages/user/Dashboard.jsx"));
const SignIn = lazy(() => import("./pages/user/SignIn"));
const Register = lazy(() => import("./pages/user/Register"));
const NotFound = lazy(() => import("./pages/user/NotFound"));

const MarketingAcquisitionGrowth = lazy(
  () => import("./pages/user/feature/MarketingAcquisitionGrowth")
);
const SalesCRM = lazy(() => import("./pages/user/feature/SalesCRM"));
const OperationProductivity = lazy(
  () => import("./pages/user/feature/OperationProductivity")
);
const FinanceAccounting = lazy(
  () => import("./pages/user/feature/FinanceAccounting")
);
const HumanResourceInformationSystem = lazy(
  () => import("./pages/user/feature/HumanResourceInformationSystem")
);
const BusinessIntelligenceAI = lazy(
  () => import("./pages/user/feature/BusinessIntelligenceAI")
);
const CustomAndEnterpriseService = lazy(
  () => import("./pages/user/feature/CustomAndEnterpriseService.jsx")
);

function RouteFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center text-sm font-medium text-[#303841]">
      Memuat halaman...
    </div>
  );
}

// ProtectedRoute menjaga akses ke rute privat berbasis status sesi pengguna.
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
  }, []);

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

// App menjadi satu-satunya pemilik state katalog produk.
function App() {
  const [products, setProducts] = useState([]);
  const [hasFetchedProducts, setHasFetchedProducts] = useState(false);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [productError, setProductError] = useState("");

  const fetchProducts = useCallback(
    async ({ signal, force = false } = {}) => {
      if (hasFetchedProducts && !force) {
        return products;
      }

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
        setHasFetchedProducts(true);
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
    },
    [hasFetchedProducts, products]
  );

  const handleEnsureProductsLoaded = useCallback(
    async (signal) => {
      try {
        await fetchProducts({ signal, force: false });
      } catch {
        // Error sudah disimpan ke productError untuk ditampilkan oleh halaman.
      }
    },
    [fetchProducts]
  );

  const handleRefreshProducts = useCallback(async () => {
    try {
      await fetchProducts({ force: true });
      return true;
    } catch {
      return false;
    }
  }, [fetchProducts]);

  return (
    <Suspense fallback={<RouteFallback />}>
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
                onEnsureLoaded={handleEnsureProductsLoaded}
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
                  onEnsureLoaded={handleEnsureProductsLoaded}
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
            element={<BusinessIntelligenceAI />}
          />
          <Route
            path="/feature/custom-and-enterprise-service"
            element={<CustomAndEnterpriseService />}
          />
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;