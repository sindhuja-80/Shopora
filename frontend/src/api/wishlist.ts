import type { Product } from "../types/Product";
import http from "./http";

interface WishlistResponse {
  products: Product[];
}

export const getWishlist = async (): Promise<Product[]> => {
  const { data } = await http.get<WishlistResponse>("/api/wishlist");
  return data.products;
};

export const addWishlistItem = async (productId: number): Promise<void> => {
  await http.post(`/api/wishlist/products/${productId}`);
};

export const removeWishlistItem = async (productId: number): Promise<void> => {
  await http.delete(`/api/wishlist/products/${productId}`);
};
