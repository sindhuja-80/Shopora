import type { Product } from "../types/Product";
import http from "./http";

interface ProductDto {
  id: number;
  title: string;
  description?: string | null;
  mrpPrice: number;
  sellingPrice: number;
  quantity: number;
  color?: string | null;
  images?: string[] | null;
  numRatings?: number;
  sizes?: string | null;
  category?: {
    categoryId?: string | null;
    name?: string | null;
  } | null;
}

interface ProductPageDto {
  content: ProductDto[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  empty: boolean;
}

export interface ProductListParams {
  category?: string;
  color?: string;
  minPrice?: string;
  maxPrice?: string;
  minDiscount?: string;
  sort?: string;
  pageNumber?: number;
}

export interface ProductPage {
  content: Product[];
  totalPages: number;
  totalElements: number;
  pageNumber: number;
  pageSize: number;
  empty: boolean;
}

const toProduct = (dto: ProductDto): Product => ({
  id: dto.id,
  title: dto.title,
  description: dto.description ?? "",
  mrpPrice: dto.mrpPrice,
  sellingPrice: dto.sellingPrice,
  quantity: dto.quantity,
  color: dto.color ?? "",
  images: (dto.images ?? []).filter((image) => /^https?:\/\//i.test(image)),
  numRatings: dto.numRatings ?? 0,
  sizes: dto.sizes ?? "",
  category: dto.category
    ? {
        categoryId: dto.category.categoryId ?? "",
        name: dto.category.name ?? "",
      }
    : null,
});

export const getProducts = async (
  params: ProductListParams,
  signal?: AbortSignal
): Promise<ProductPage> => {
  const response = await http.get<ProductPageDto>("/products", {
    params,
    signal,
  });

  return {
    content: response.data.content.map(toProduct),
    totalPages: response.data.totalPages,
    totalElements: response.data.totalElements,
    pageNumber: response.data.number,
    pageSize: response.data.size,
    empty: response.data.empty,
  };
};

export const getProduct = async (
  productId: string,
  signal?: AbortSignal
): Promise<Product> => {
  const response = await http.get<ProductDto>(`/products/${productId}`, {
    signal,
  });

  return toProduct(response.data);
};

export const searchProducts = async (
  query: string,
  signal?: AbortSignal
): Promise<Product[]> => {
  const { data } = await http.get<ProductDto[]>("/products/search", {
    params: { query },
    signal,
  });
  return data.map(toProduct);
};
