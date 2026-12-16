import React from "react";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Dashboard from "../pages/user/Dashboard.jsx";

function DashboardRoute() {
  return (
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  );
}

export default DashboardRoute;
