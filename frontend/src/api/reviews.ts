import http from "./http";

export interface ProductReview {
  id: number;
  reviewText: string;
  rating: string | number;
  productImages: string[] | null;
  createdAt: string;
  user: {
    fullName: string | null;
    email?: string | null;
  } | null;
}

export const getProductReviews = async (
  productId: string,
  signal?: AbortSignal
): Promise<ProductReview[]> => {
  const { data } = await http.get<ProductReview[]>(
    `/api/products/${productId}/reviews`,
    { signal }
  );
  return data;
};

export const createProductReview = async (
  productId: string,
  reviewText: string,
  reviewRating: number
): Promise<ProductReview> => {
  const { data } = await http.post<ProductReview>(
    `/api/products/${productId}/reviews`,
    { reviewText, reviewRating, productImages: [] }
  );
  return data;
};
