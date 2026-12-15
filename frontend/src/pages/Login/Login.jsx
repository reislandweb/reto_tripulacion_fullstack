import { useState } from "react";
import { useNavigate } from "react-router";
import { login } from "../../services/auth.service";
import "./login.scss";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const respuesta = await login(email, password);

      console.log("Login correcto:", respuesta);

      // La cookie HttpOnly la gestiona automáticamente el navegador.

      // Redirigir al Dashboard
      navigate("/");

    } catch (error) {
      console.error("Error en el login:", error);
    }
  };

  return (
    <main className="hs-login">
      <div className="hs-login__layout">
        <section className="hs-login__story" aria-label="Hornetsecurity">
          <div className="hs-login__ambient" aria-hidden="true">
            <i /><i /><i /><span />
          </div>

          <div className="hs-login__story-content">
            <p className="hs-login__eyebrow">
              Plataforma interna · Departamento comercial
            </p>
          </div>

          <div className="hs-login__visual" aria-hidden="true">
            <img src="/logo_stacked_color.png" alt="" />
          </div>

          <div className="hs-login__assurance">
            <span className="hs-login__assurance-icon" aria-hidden="true">✓</span>
            <span>
              <strong>Cuenta corporativa</strong>
              <small>Solo para personal autorizado</small>
            </span>
            <i className="hs-status hs-status--success" aria-label="Acceso interno" />
          </div>
        </section>

        <section className="hs-login__panel" aria-labelledby="login-title">
          <div className="hs-login__card">
            <div className="hs-login__mobile-brand">
              <img src="/logo_stacked_color.png" alt="Hornetsecurity" />
            </div>

            <div className="hs-login__intro">
              <h1 id="login-title">Iniciar sesión</h1>
              <p className="hs-login__description">
                Introduce tu correo y contraseña.
              </p>
            </div>

            <form className="hs-login__form" onSubmit={handleLogin}>
              <div className="hs-field">
                <label className="hs-field__label" htmlFor="login-email">
                  Correo electrónico
                </label>

                <input
                  className="hs-input"
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="correo@empresa.com"
                  required
                />
              </div>

              <div className="hs-field">
                <label className="hs-field__label" htmlFor="login-password">
                  Contraseña
                </label>

                <input
                  className="hs-input"
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Introduce tu contraseña"
                  required
                />
              </div>

              <button
                className="hs-btn hs-btn--fill hs-login__submit"
                type="submit"
              >
                Entrar
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}