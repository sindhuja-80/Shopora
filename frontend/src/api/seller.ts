import http from "./http";
import type { Order } from "./orders";

export type SellerOrderStatus =
  | "PENDING"
  | "PLACED"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface SellerProfile {
  id: number;
  sellerName: string;
  role: string;
  emailVerified: boolean;
  accountStatus: string;
}

export interface SellerReport {
  totalEarnings: number | null;
  totalSales: number | null;
  totalRefunds: number | null;
  totalTax: number | null;
  netEarnings: number | null;
  totalOrders: number | null;
  canceledOrders: number | null;
  totalTranscations: number | null;
}

export interface SellerTransaction {
  id: number;
  date: string;
  orderId: number;
  amount: number;
  customerName: string | null;
}

export const getSellerProfile = async (
  signal?: AbortSignal
): Promise<SellerProfile> => {
  const { data } = await http.get<SellerProfile>("/sellers/profile", { signal });
  return data;
};

export const updateSellerProfile = async (
  sellerName: string
): Promise<SellerProfile> => {
  const { data } = await http.patch<SellerProfile>("/sellers", { sellerName });
  return data;
};

export const getSellerReport = async (
  signal?: AbortSignal
): Promise<SellerReport> => {
  const { data } = await http.get<SellerReport>("/sellers/report", { signal });
  return data;
};

export const getSellerOrders = async (
  signal?: AbortSignal
): Promise<Order[]> => {
  const { data } = await http.get<Order[]>("/api/seller/orders", { signal });
  return data;
};

export const updateSellerOrderStatus = async (
  orderId: number,
  status: SellerOrderStatus
): Promise<Order> => {
  const { data } = await http.patch<Order>(
    `/api/seller/orders/${orderId}/status/${status}`
  );
  return data;
};

export const getSellerTransactions = async (
  signal?: AbortSignal
): Promise<SellerTransaction[]> => {
  const { data } = await http.get<SellerTransaction[]>("/api/transaction/seller", {
    signal,
  });
  return data;
};
