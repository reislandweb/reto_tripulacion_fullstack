const API_URL = 'http://localhost:3000/api';

export async function apiRequest(endpoint, options = {}) {

  const response = await fetch(`${API_URL}${endpoint}`, options);

  if (!response.ok) {
    throw new Error(`Error HTTP: ${response.status}`);
  }

  return response.json();
}