import { apiRequest } from "./api.service";

export const login = async (email, password) => {
  return apiRequest("/user/login", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
    }),
  });
};

export const getCurrentUser = async () => {
  return apiRequest("/user/me", {
    method: "GET",
  });
};

// Solicita cerrar la sesión
export const logout = async () => { 
  return apiRequest("/user/logout", { 
    method: "POST", }); };
