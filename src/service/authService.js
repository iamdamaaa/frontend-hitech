import { api } from "../lib/api";

export async function loginUser(credentials) {
  const { data } = await api.post("/api/auth/login", credentials);
  return data;
}

export async function logoutUser() {
  const { data } = await api.post("/api/auth/logout");
  return data;
}

export async function getCurrentUser() {
  const { data } = await api.get("/api/auth/me");
  return data.user ?? data.data ?? null;
}