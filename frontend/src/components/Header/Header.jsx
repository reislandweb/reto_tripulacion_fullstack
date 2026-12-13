import "./header.scss";

export default function Header() {
  return (
    <header className="hs-app-header">
      <div className="hs-app-header__inner">
        <a className="hs-app-header__brand" href="/" aria-label="Hornetsecurity, inicio">
          <img src="/logo_stacked_color.png" alt="Hornetsecurity" />
        </a>
        <span className="hs-app-header__divider" aria-hidden="true" />
        <p className="hs-app-header__tagline">Seguridad para el trabajo diario</p>
        <span className="hs-app-header__context"><i aria-hidden="true" />Entorno de trabajo</span>
        <button className="hs-app-header__logout" type="button">Cerrar sesión</button>
      </div>
    </header>
  );
}
