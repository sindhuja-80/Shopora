export type UserRole = "ROLE_ADMIN" | "ROLE_CUSTOMER" | "ROLE_SELLER";

const AUTH_TOKEN_KEY = "shopora.auth.jwt";
const AUTH_ROLE_KEY = "shopora.auth.role";
export const AUTH_CHANGED_EVENT = "shopora:auth-changed";

const isStorageAvailable = (): boolean =>
  typeof window !== "undefined" && typeof window.localStorage !== "undefined";

const notifyAuthChanged = (): void => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
  }
};

export const getAuthToken = (): string | null => {
  if (!isStorageAvailable()) return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
};

export const getAuthRole = (): UserRole | null => {
  if (!isStorageAvailable()) return null;
  const role = localStorage.getItem(AUTH_ROLE_KEY);
  return role === "ROLE_ADMIN" ||
    role === "ROLE_CUSTOMER" ||
    role === "ROLE_SELLER"
    ? role
    : null;
};

export const storeSellerAuth = (token: string): void => {
  storeAuth(token, "ROLE_SELLER");
};

export const storeAuth = (token: string, role: UserRole): void => {
  if (!isStorageAvailable()) return;
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_ROLE_KEY, role);
  notifyAuthChanged();
};

export const clearAuth = (): void => {
  if (!isStorageAvailable()) return;
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_ROLE_KEY);
  notifyAuthChanged();
};