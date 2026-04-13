import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000",
  withCredentials: true, // envía cookies automáticamente (refresh token)
});

// ─── Request interceptor ─────────────────────────────────────
// Adjunta el access token a cada request automáticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Response interceptor ────────────────────────────────────
// Si el server devuelve 401 con TOKEN_EXPIRED,
// intenta renovar el access token silenciosamente y reintenta el request original
let isRefreshing = false;
let pendingRequests = [];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    const isExpired =
      error.response?.status === 401 &&
      error.response?.data?.code === "TOKEN_EXPIRED" &&
      !original._retry;

    if (!isExpired) return Promise.reject(error);

    if (isRefreshing) {
      // Si ya hay un refresh en curso, encolar el request
      return new Promise((resolve, reject) => {
        pendingRequests.push({ resolve, reject });
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL || "http://localhost:4000"}/auth/refresh`,
        {},
        { withCredentials: true }
      );

      const newToken = data.accessToken;
      localStorage.setItem("accessToken", newToken);

      // Resolver requests pendientes
      pendingRequests.forEach(({ resolve }) => resolve(newToken));
      pendingRequests = [];

      original.headers.Authorization = `Bearer ${newToken}`;
      return api(original);
    } catch (refreshError) {
      // Refresh falló — cerrar sesión
      pendingRequests.forEach(({ reject }) => reject(refreshError));
      pendingRequests = [];
      localStorage.removeItem("accessToken");
      window.location.href = "/login";
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
