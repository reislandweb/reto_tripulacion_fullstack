import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";
import { getCurrentUser } from "../services/auth.service";

export default function PrivateRoute() {
  const [authenticated, setAuthenticated] = useState(null);

  useEffect(() => {
    const verifySession = async () => {
      try {
        await getCurrentUser();
        setAuthenticated(true);
      } catch {
        setAuthenticated(false);
      }
    };

    verifySession();
  }, []);

  if (authenticated === null) {
    return <p>Comprobando sesión...</p>;
  }

  return authenticated
    ? <Outlet />
    : <Navigate to="/login" replace />;
}