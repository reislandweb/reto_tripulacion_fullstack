import { apiRequest } from "./api.service";

export const login = async (email, password) => {
  return apiRequest("/user/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });
};
