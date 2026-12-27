import axios from "axios";

const API = import.meta.env.VITE_API_BASE_URL;

export async function loginAdmin(email, password) {
  const response = await axios.post(`${API}/auth/login`, {
    email,
    password,
  });

  return response.data;
}

export async function getAdminProfile(token) {
  const response = await axios.get(`${API}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}