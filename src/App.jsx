import { useEffect, useState } from "react";
import { getCurrentUser } from "@/service/authService";
import { Routes, Route, Navigate, useLocation } from "react-router";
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

function ProtectedRoute({ children }) {
  const location = useLocation();
  const [authStatus, setAuthStatus] = useState("loading"); // "loading" | "authenticated" | "unauthenticated"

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
  return (
    <Routes>
      <Route element={<UserLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/umkm-market" element={<UmkmMarket />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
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