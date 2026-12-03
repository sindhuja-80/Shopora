export interface Product {
  id: number;
  title: string;
  description: string;
  mrpPrice: number;
  sellingPrice: number;
  quantity: number;
  color: string;
  images: string[];
  numRatings: number;
  sizes?: string;
  category: {
    categoryId: string;
    name: string;
  } | null;
}
