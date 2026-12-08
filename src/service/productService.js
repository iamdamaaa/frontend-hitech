import { api } from "../lib/api";

export async function getProducts() {
  const { data } = await api.get("/api/products");
  return data.data ?? data;
}

export async function createProduct(payload) {
  const { data } = await api.post("/api/products", payload);
  return data.data ?? data;
}

export async function patchProduct(id, payload) {
  const { data } = await api.patch(`/api/products/${id}`, payload);
  return data.data ?? data;
}

export async function replaceProduct(id, payload) {
  const { data } = await api.put(`/api/products/${id}`, payload);
  return data.data ?? data;
}

export async function deleteProduct(id) {
  const { data } = await api.delete(`/api/products/${id}`);
  return data.data ?? data;
}