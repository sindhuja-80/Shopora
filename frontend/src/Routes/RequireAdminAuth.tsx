import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthRole } from "../api/useCustomerAuth";

interface RequireAdminAuthProps {
  children: React.ReactNode;
}

const RequireAdminAuth = ({ children }: RequireAdminAuthProps) => {
  const role = useAuthRole();
  const location = useLocation();

  if (role === "ROLE_ADMIN") return <>{children}</>;
  if (role) return <Navigate to="/" replace />;

  const next = `${location.pathname}${location.search}`;
  return (
    <Navigate
      to={`/admin/login?next=${encodeURIComponent(next)}`}
      replace
    />
  );
};

export default RequireAdminAuth;
