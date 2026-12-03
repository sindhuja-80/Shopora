import type { Product } from "../types/Product";
import http from "./http";

export interface CartItem {
  id: number;
  size: string | null;
  quantity: number;
  mrpPrice: number;
  sellingPrice: number;
  product: Product;
}

export interface Cart {
  totalSellingPrice: number;
  totalItem: number;
  discount: number;
  totalMrpPrice: number;
  couponCode: string | null;
  couponDiscountAmount: number;
  cartItems: CartItem[];
}

export const getCart = async (signal?: AbortSignal): Promise<Cart> => {
  const response = await http.get<Cart>("/api/cart", { signal });
  return response.data;
};

export const addCartItem = async (
  productId: number,
  quantity: number,
  size?: string
): Promise<void> => {
  await http.put("/api/cart/add", { productId, quantity, size });
};

export const updateCartItem = async (
  cartItemId: number,
  quantity: number
): Promise<void> => {
  await http.put(`/api/cart/item/${cartItemId}`, { quantity });
};

export const removeCartItem = async (cartItemId: number): Promise<void> => {
  await http.delete(`/api/cart/item/${cartItemId}`);
};

export const applyCartCoupon = async (
  code: string,
  apply: boolean
): Promise<Cart> => {
  const { data } = await http.post<Cart>("/api/coupons/apply", null, {
    params: { apply, code },
  });
  return data;
};
