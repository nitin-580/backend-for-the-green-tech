import { Navigate, useLocation } from "react-router-dom";
import { getFallbackRouteByRole } from "../app/utils";

type ProtectedRouteProps = {
  children: JSX.Element;
  allowedRoles?: string[];
};

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("userRole") || "";

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && allowedRoles.length && !allowedRoles.includes(role)) {
    return <Navigate to={getFallbackRouteByRole(role)} replace />;
  }

  return children;
}
