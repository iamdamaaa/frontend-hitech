import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router";
import { getCurrentUser } from "@/service/authService";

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

export default ProtectedRoute;
