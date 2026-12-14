
import axios from "axios";

export const api = axios.create({
  baseURL: "",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url;

    const isPublicAuthEndpoint =
      requestUrl?.includes("/api/auth/login") ||
      requestUrl?.includes("/api/auth/register");

    if (status === 401 && !isPublicAuthEndpoint) {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    return Promise.reject(error);
  },
);