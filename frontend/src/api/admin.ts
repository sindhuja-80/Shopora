import http from "./http";
import type { Product } from "../types/Product";

export type AccountStatus =
  | "PENDING_VERIFICATION"
  | "ACTIVE"
  | "SUSPENDED"
  | "DEACTIVATED"
  | "BANNED"
  | "CLOSED";

export interface AdminSeller {
  id: number;
  sellerName: string;
  email: string;
  mobile: string;
  GSTIN: string | null;
  businessName: string | null;
  accountStatus: AccountStatus;
}

export interface Coupon {
  id: number;
  code: string;
  discountPercentage: number;
  validityStartDate: string;
  validityExpireDate: string;
  minimumOrderValue: number;
  active: boolean;
}

export type AvailableCoupon = Pick<
  Coupon,
  "id" | "code" | "discountPercentage" | "minimumOrderValue" | "validityExpireDate"
>;

export interface HomeCategory {
  id: number;
  name: string;
  image: string;
  categoryId: string;
  section: "ELECTRIC_CATEGORIES" | "GRID" | "SHOP_BY_CATEGORIES" | "DEALS";
}

export interface Deal {
  id: number;
  discount: number;
  category: HomeCategory;
}

export interface AdminPhotoLessProduct {
  id: number;
  title: string;
  images: string[];
  category: {
    name: string | null;
  } | null;
  seller: {
    sellerName: string;
  } | null;
}

export interface AdminProductInput {
  title: string;
  description: string;
  mrpPrice: number;
  sellingPrice: number;
  quantity: number;
  color: string;
  images: string[];
  category: string;
  category2: string;
  category3: string;
  sizes: string;
}

export const createAdminProduct = async (
  sellerId: number,
  product: AdminProductInput
): Promise<Product> => {
  const { data } = await http.post<Product>("/admin/products", product, {
    params: { sellerId },
  });
  return data;
};

export const getAdminSellers = async (
  status?: AccountStatus,
  signal?: AbortSignal
): Promise<AdminSeller[]> => {
  const { data } = await http.get<AdminSeller[]>("/sellers", {
    params: status ? { status } : undefined,
    signal,
  });
  return data;
};

export const updateSellerStatus = async (
  sellerId: number,
  status: AccountStatus
): Promise<void> => {
  await http.patch(`/api/seller/${sellerId}/status/${status}`);
};

export const getCoupons = async (
  signal?: AbortSignal
): Promise<Coupon[]> => {
  const { data } = await http.get<Coupon[]>("/api/coupons/admin/all", {
    signal,
  });
  return data;
};

export const getAvailableCoupons = async (
  signal?: AbortSignal
): Promise<AvailableCoupon[]> => {
  const { data } = await http.get<AvailableCoupon[]>("/api/coupons/available", {
    signal,
  });
  return data;
};

export const createCoupon = async (
  coupon: Omit<Coupon, "id">
): Promise<Coupon> => {
  const { data } = await http.post<Coupon>("/api/coupons/admin/create", coupon);
  return data;
};

export const deleteCoupon = async (couponId: number): Promise<void> => {
  await http.delete(`/api/coupons/admin/delete/${couponId}`);
};

export const getDeals = async (signal?: AbortSignal): Promise<Deal[]> => {
  const { data } = await http.get<Deal[]>("/deals", { signal });
  return data;
};

export const createDeal = async (
  discount: number,
  categoryId: number
): Promise<Deal> => {
  const { data } = await http.post<Deal>("/admin/deals", {
    discount,
    category: { id: categoryId },
  });
  return data;
};

export const updateDeal = async (
  dealId: number,
  discount: number,
  categoryId: number
): Promise<Deal> => {
  const { data } = await http.patch<Deal>(`/admin/deals/${dealId}`, {
    discount,
    category: { id: categoryId },
  });
  return data;
};

export const deleteDeal = async (dealId: number): Promise<void> => {
  await http.delete(`/admin/deals/${dealId}`);
};

export const getProductsWithoutImages = async (
  signal?: AbortSignal
): Promise<AdminPhotoLessProduct[]> => {
  const { data } = await http.get<AdminPhotoLessProduct[]>(
    "/admin/products/without-images",
    { signal }
  );
  return data;
};

export const deleteProductWithoutImages = async (
  productId: number
): Promise<void> => {
  await http.delete(`/admin/products/without-images/${productId}`);
};

export const getHomeCategories = async (
  section?: HomeCategory["section"],
  signal?: AbortSignal
): Promise<HomeCategory[]> => {
  const { data } = await http.get<HomeCategory[]>("/admin/home-category", {
    params: section ? { section } : undefined,
    signal,
  });
  return data;
};

export const getPublicHomeCategories = async (
  section?: HomeCategory["section"],
  signal?: AbortSignal
): Promise<HomeCategory[]> => {
  const { data } = await http.get<HomeCategory[]>("/home/categories", {
    params: section ? { section } : undefined,
    signal,
  });
  return data;
};

export const updateHomeCategory = async (
  categoryId: number,
  category: Pick<HomeCategory, "name" | "image" | "categoryId" | "section">
): Promise<HomeCategory> => {
  const { data } = await http.patch<HomeCategory>(
    `/admin/home-category/${categoryId}`,
    category
  );
  return data;
};

export const createHomeCategories = async (
  categories: Array<
    Pick<HomeCategory, "name" | "image" | "categoryId" | "section">
  >,
): Promise<void> => {
  await http.post("/home/categories", categories);
};
