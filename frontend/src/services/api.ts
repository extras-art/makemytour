import axios from "axios";

const DEFAULT_API_URL =
  process.env.NODE_ENV === "production"
    ? "https://makemytour-wgfh.onrender.com"
    : "http://localhost:4040";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getGuestSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("mmt_guest_session");
  if (!id) {
    id = `guest-${Math.random().toString(36).slice(2)}-${Date.now()}`;
    localStorage.setItem("mmt_guest_session", id);
  }
  return id;
}

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("mmt_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.headers["X-Guest-Session"] = getGuestSessionId();
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      const url = err.config?.url || "";
      if (!url.includes("/api/auth/login") && !url.includes("/api/auth/register")) {
        localStorage.removeItem("mmt_token");
        localStorage.removeItem("mmt_user");
      }
    }
    return Promise.reject(err);
  }
);

export default api;
