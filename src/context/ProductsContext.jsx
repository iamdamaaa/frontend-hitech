import { useSyncExternalStore } from "react";
import { api } from "@/lib/api";

let state = {
  products: [],
  hasFetchedProducts: false,
  isLoadingProducts: false,
  productError: "",
};

const listeners = new Set();
let inFlightRequest = null;

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function setState(partial) {
  state = { ...state, ...partial };
  emitChange();
}

function subscribe(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

export function setProducts(updater) {
  const nextProducts =
    typeof updater === "function" ? updater(state.products) : updater;
  setState({ products: nextProducts });
}

export async function fetchProducts({ signal, force = false } = {}) {
  if (state.hasFetchedProducts && !force) {
    return state.products;
  }

  if (inFlightRequest && !force) {
    return inFlightRequest;
  }

  setState({ isLoadingProducts: true, productError: "" });

  const request = (async () => {
    try {
      const response = await api.get("/api/products", { signal });
      const payload = response.data;

      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.products)
            ? payload.products
            : [];

      setState({
        products: list,
        hasFetchedProducts: true,
      });
      return list;
    } catch (err) {
      if (signal?.aborted) return [];

      const message =
        err.response?.data?.message ||
        err.message ||
        "Gagal mengambil daftar produk dari server.";

      setState({ productError: message });
      throw err;
    } finally {
      if (inFlightRequest === request) {
        inFlightRequest = null;
      }
      if (!signal?.aborted) {
        setState({ isLoadingProducts: false });
      }
    }
  })();

  if (!force) {
    inFlightRequest = request;
  }

  return request;
}

export async function ensureProductsLoaded(signal) {
  try {
    await fetchProducts({ signal, force: false });
  } catch {
    // Error sudah disimpan ke productError untuk ditampilkan oleh halaman.
  }
}

export async function refreshProducts() {
  try {
    await fetchProducts({ force: true });
    return true;
  } catch {
    return false;
  }
}

export function useProducts() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return {
    ...snapshot,
    setProducts,
    fetchProducts,
    ensureProductsLoaded,
    refreshProducts,
  };
}
