import React, { Suspense, lazy } from "react";
import { Routes, Route } from "react-router";

import UserLayout from "./layout/UserLayout.jsx";
import Home from "./pages/user/Home.jsx";

const UmkmMarket = lazy(() => import("./pages/user/UmkmMarket"));
const DashboardRoute = lazy(() => import("./routes/DashboardRoute.jsx"));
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

// App hanya mengelola routing tingkat atas; state produk & guard rute di-lazy-load di rute terkait.
function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<UserLayout />}>
          <Route path="/" element={<Home />} />

          <Route path="/umkm-market" element={<UmkmMarket />} />

          <Route path="/dashboard" element={<DashboardRoute />} />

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