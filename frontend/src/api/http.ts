import axios from "axios";
import { clearAuth, getAuthToken } from "./authStorage";

const apiBaseUrl =
  process.env.REACT_APP_API_BASE_URL ||
  "https://shopora-wm3s.onrender.com";

const normalizeRequestPath = (input: string): string => {
  if (!input) return "/";

  try {
    const parsed = new URL(input, "http://localhost");
    return parsed.pathname.split("?")[0].replace(/\/+$/, "") || "/";
  } catch {
    return input.split("?")[0].replace(/\/+$/, "") || "/";
  }
};

const http = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    Accept: "application/json",
  },
  timeout: 75000,
  withCredentials: false,
});

const isPublicRequest = (path: string, method: string): boolean =>
  path === "/products" ||
  path.startsWith("/products/") ||
  path.startsWith("/auth/") ||
  (path === "/home/categories" && method === "get") ||
  path === "/sellers/login" ||
  (path === "/sellers" && method === "post") ||
  (method === "get" && /^\/api\/products\/[^/]+\/reviews$/.test(path));

const requiresAuthentication = (path: string): boolean =>
  path === "/api" ||
  path.startsWith("/api/") ||
  path === "/users" ||
  path.startsWith("/users/") ||
  path === "/admin" ||
  path.startsWith("/admin/") ||
  path === "/home/categories" ||
  path === "/sellers" ||
  path.startsWith("/sellers/");

http.interceptors.request.use((config) => {
  const requestPath = normalizeRequestPath(config.url ?? "");
  const requestMethod = (config.method ?? "get").toLowerCase();

  if (
    requiresAuthentication(requestPath) &&
    !isPublicRequest(requestPath, requestMethod)
  ) {
    const token = getAuthToken();
    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }
  }

  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.response) {
      return Promise.reject(error);
    }

    const responseData: unknown = error.response.data;
    let responseMessage: string | undefined;
    if (responseData && typeof responseData === "object") {
      const body = responseData as { message?: unknown; detail?: unknown };
      if (typeof body.message === "string" && body.message.trim()) {
        responseMessage = body.message;
      } else if (typeof body.detail === "string" && body.detail.trim()) {
        responseMessage = body.detail;
      }
    }

    const sentAuthorization = Boolean(
      error.config?.headers?.get("Authorization")
    );
    if (error.response.status === 401 && sentAuthorization) {
      clearAuth();
      error.message = "Your session has expired. Please sign in again.";
    } else if (
      error.response.status >= 500 &&
      (!responseMessage || responseMessage.toLowerCase() === "internal server error")
    ) {
      error.message = "The server could not complete your request. Please try again.";
    } else if (responseMessage) {
      error.message = responseMessage;
    }

    return Promise.reject(error);
  }
);

export default http;