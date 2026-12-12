import { useState } from "react";
import  { login }  from '../../services/auth.service'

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
    <>
      <img src="logo_stacked_color.png" alt="Logo de la marca" />

      <form onSubmit={handleLogin}>
        <div>
          <label>Email</label>
          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Introduce tu email"
            required
          />
        </div>

        <div>
          <label>Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Introduce tu contraseña"
            required
          />
        </div>

        <button type="submit">Entrar</button>
      </form>

      <p>«Global Threats require Global Protection.»</p>
    </>
  );
}
