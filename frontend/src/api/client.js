// ============================================================
// Client axios centralisé
// - Base URL : /api (proxied vers Django par Vite en dev)
// - Ajoute automatiquement Authorization: Bearer <access>
// - Sur 401 : tente un refresh automatique, sinon logout
// ============================================================
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "/api";

const client = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

let isRefreshing = false;
let pendingRequests = [];

const storage = {
  getAccess: () => localStorage.getItem("pharmastock.access"),
  getRefresh: () => localStorage.getItem("pharmastock.refresh"),
  setTokens: (access, refresh) => {
    if (access) localStorage.setItem("pharmastock.access", access);
    if (refresh) localStorage.setItem("pharmastock.refresh", refresh);
  },
  clear: () => {
    localStorage.removeItem("pharmastock.access");
    localStorage.removeItem("pharmastock.refresh");
  },
};

client.interceptors.request.use((config) => {
  const token = storage.getAccess();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (
      error.response?.status === 401 &&
      !original._retry &&
      !original.url?.includes("/auth/login") &&
      !original.url?.includes("/auth/refresh")
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingRequests.push({ resolve, reject, original });
        });
      }
      original._retry = true;
      isRefreshing = true;

      try {
        const refresh = storage.getRefresh();
        if (!refresh) throw new Error("No refresh token");
        const { data } = await axios.post(`${API_URL}/auth/refresh/`, {
          refresh,
        });
        storage.setTokens(data.access, data.refresh || refresh);
        pendingRequests.forEach(({ resolve, original: orig }) => {
          orig.headers.Authorization = `Bearer ${data.access}`;
          resolve(client(orig));
        });
        pendingRequests = [];
        original.headers.Authorization = `Bearer ${data.access}`;
        return client(original);
      } catch (e) {
        pendingRequests.forEach(({ reject }) => reject(e));
        pendingRequests = [];
        storage.clear();
        if (!window.location.pathname.startsWith("/login")) {
          window.location.href = "/login";
        }
        return Promise.reject(e);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export { storage };
export default client;
