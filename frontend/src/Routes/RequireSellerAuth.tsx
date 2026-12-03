import React from "react";
import { Navigate } from "react-router-dom";
import { clearAuth, getAuthRole, getAuthToken } from "../api/authStorage";

interface RequireSellerAuthProps {
  children: React.ReactNode;
}

const RequireSellerAuth = ({ children }: RequireSellerAuthProps) => {
  if (!getAuthToken() || getAuthRole() !== "ROLE_SELLER") {
    clearAuth();
    return <Navigate to="/become-seller" replace />;
  }

  return <>{children}</>;
};

export default RequireSellerAuth;
