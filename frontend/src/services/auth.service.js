import { apiRequest } from "./api.service";

export const login = async (email, password) => {
  try {
    return await apiRequest("/user/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  } catch (error) {
    throw new Error("No se pudo iniciar sesión", { cause: error });
  }
};

export const getCurrentUser = async () => {
  try {
    return await apiRequest("/user/me", { method: "GET" });
  } catch (error) {
    throw new Error("No se pudo comprobar la sesión", { cause: error });
  }
};

// Solicita cerrar la sesión
export const logout = async () => {
  try {
    return await apiRequest("/user/logout", { method: "POST" });
  } catch (error) {
    throw new Error("No se pudo cerrar la sesión", { cause: error });
  }
};
