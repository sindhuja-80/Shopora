import http from "./http";
import type { OrderAddress } from "./orders";

export interface CustomerProfile {
  id: number;
  fullName: string;
  email: string;
  mobile: string;
  age: number | null;
  addresses: SavedAddress[];
}

export type SavedAddress = OrderAddress & { id: number };

export const getCustomerProfile = async (
  signal?: AbortSignal
): Promise<CustomerProfile> => {
  const { data } = await http.get<CustomerProfile>("/users/profile", { signal });
  return data;
};

export const addCustomerAddress = async (
  address: OrderAddress
): Promise<SavedAddress> => {
  const { data } = await http.post<SavedAddress>("/users/addresses", address);
  return data;
};

export const updateCustomerAddress = async (
  addressId: number,
  address: OrderAddress
): Promise<SavedAddress> => {
  const { data } = await http.put<SavedAddress>(
    `/users/addresses/${addressId}`,
    address
  );
  return data;
};

export const updateCustomerMobile = async (
  mobile: string
): Promise<CustomerProfile> => {
  const { data } = await http.patch<CustomerProfile>("/users/profile", { mobile });
  return data;
};
