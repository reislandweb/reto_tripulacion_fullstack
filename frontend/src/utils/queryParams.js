// Función genérica para crear los parámetros de las funciones
export const buildQueryString = (params = {}) => {
  const queryParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params ?? {})) {
    if (value != null && value !== "") {
      queryParams.set(key, value);
    }
  }

  return queryParams.toString();
};
