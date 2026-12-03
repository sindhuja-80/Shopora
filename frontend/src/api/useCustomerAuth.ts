import { useSyncExternalStore } from "react";
import { AUTH_CHANGED_EVENT, getAuthRole, getAuthToken } from "./authStorage";

const subscribe = (onStoreChange: () => void): (() => void) => {
  window.addEventListener(AUTH_CHANGED_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(AUTH_CHANGED_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
};

const getSnapshot = () =>
  getAuthToken() ? getAuthRole() : null;

export const useAuthRole = () =>
  useSyncExternalStore(subscribe, getSnapshot, () => null);

export const useCustomerAuth = (): boolean =>
  useAuthRole() === "ROLE_CUSTOMER";
