import { useState } from "react";
import { useNavigate } from "react-router";
import { logout } from "../../services/auth.service";
import "./header.scss";

export default function Header() {
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError(false);

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      setLogoutError(true);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="hs-app-header">
      <div className="hs-app-header__inner">
        <a className="hs-app-header__brand" href="/" aria-label="prospeccionComercial, inicio">
          <img src="/logo_stacked_color.png" alt="Prospección Comercial" />
        </a>
        <span className="hs-app-header__divider" aria-hidden="true" />
        <p className="hs-app-header__tagline">Prospección comercial de pymes</p>
        <span className="hs-app-header__context"><i aria-hidden="true" />Entorno de trabajo</span>
        <button className="hs-app-header__logout" type="button" onClick={handleLogout} disabled={isLoggingOut}>
          {isLoggingOut ? "Cerrando sesión…" : "Cerrar sesión"}
        </button>
        {logoutError && <span className="hs-app-header__logout-error" role="alert">No se pudo cerrar la sesión</span>}
      </div>
    </header>
  );
}
