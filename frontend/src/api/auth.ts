import http from "./http";
import { storeAuth, storeSellerAuth } from "./authStorage";
import type { UserRole } from "./authStorage";

interface ApiResponse {
  message: string;
  newUser?: boolean;
}

export interface AuthResponse {
  jwt: string;
  message: string;
  role: UserRole;
}

export const requestSellerLoginOtp = (email: string): Promise<void> =>
  http
    .post<ApiResponse>("/auth/sent/login-signup-otp", {
      email: email.trim(),
      role: "ROLE_SELLER",
    })
    .then(() => undefined);

export const loginSeller = async (
  email: string,
  otp: string
): Promise<AuthResponse> => {
  const { data } = await http.post<AuthResponse>("/sellers/login", {
    email: email.trim(),
    otp: otp.trim(),
  });

  if (data.role !== "ROLE_SELLER") {
    throw new Error("This account is not authorized as a seller.");
  }
  if (!data.jwt) {
    throw new Error("The server did not return an authentication token.");
  }

  storeSellerAuth(data.jwt);
  return data;
};

export const requestCustomerLoginOtp = async (email: string): Promise<boolean> => {
  const { data } = await http.post<ApiResponse>("/auth/sent/login-signup-otp", {
    email: email.trim(),
    role: "ROLE_CUSTOMER",
  }, { timeout: 75000 });
  return Boolean(data.newUser);
};

export const loginCustomer = async (
  email: string,
  fullName: string,
  mobile: string,
  age: number | null,
  otp: string
): Promise<AuthResponse> => {
  const { data } = await http.post<AuthResponse>("/auth/signup", {
    email: email.trim(),
    fullname: fullName.trim() || email.trim().split("@")[0],
    mobile: mobile.trim(),
    age,
    otp: otp.trim(),
  });

  if (data.role !== "ROLE_CUSTOMER") {
    throw new Error("This account is not authorized as a customer.");
  }
  if (!data.jwt) {
    throw new Error("The server did not return an authentication token.");
  }

  storeAuth(data.jwt, data.role);
  return data;
};

export const requestAdminLoginOtp = (email: string): Promise<void> =>
  http
    .post<ApiResponse>("/auth/sent/login-signup-otp", {
      email: `signing_${email.trim()}`,
      role: "ROLE_CUSTOMER",
    })
    .then(() => undefined);

export const loginAdmin = async (
  email: string,
  otp: string
): Promise<AuthResponse> => {
  const { data } = await http.post<AuthResponse>("/auth/signing", {
    email: email.trim(),
    otp: otp.trim(),
  });

  if (data.role !== "ROLE_ADMIN") {
    throw new Error("This account is not authorized as an administrator.");
  }
  if (!data.jwt) {
    throw new Error("The server did not return an authentication token.");
  }

  storeAuth(data.jwt, data.role);
  return data;
};
