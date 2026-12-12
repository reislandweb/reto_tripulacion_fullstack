import { useState } from "react";
import  { login }  from '../../services/auth.service'
import "./login.scss";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

const handleLogin = async (e) => {
  e.preventDefault();

  try {
    const acceso = await login(email, password);

    console.log("Login correcto:", acceso);

  } catch (error) {
    console.error("Error en el login:", error);
  }
};

  return (
    <main className="hs-login">
      <section className="hs-login__card" aria-labelledby="login-title">
        <img className="hs-login__logo" src="/logo_stacked_color.png" alt="Hornetsecurity" />

        <div className="hs-login__intro">
          <p className="hs-login__eyebrow">ACCESO SEGURO</p>
          <h1 id="login-title">Bienvenido</h1>
          <p className="hs-login__description">Inicia sesión para continuar a tu espacio de protección.</p>
        </div>

        <form className="hs-login__form" onSubmit={handleLogin}>
          <div className="hs-field">
            <label className="hs-field__label" htmlFor="login-email">Correo electrónico</label>
            <input
              className="hs-input"
              id="login-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Introduce tu email"
              required
            />
          </div>

          <div className="hs-field">
            <label className="hs-field__label" htmlFor="login-password">Contraseña</label>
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

          <button className="hs-btn hs-btn--fill hs-login__submit" type="submit">Entrar</button>
        </form>

        <p className="hs-login__tagline">«Global Threats require Global Protection.»</p>
      </section>
    </main>
  );
}
