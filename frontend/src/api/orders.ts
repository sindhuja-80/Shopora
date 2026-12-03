import type { Product } from "../types/Product";
import http from "./http";

export interface OrderAddress {
  id?: number;
  name: string;
  locality: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  mobile: string;
}

export interface OrderItem {
  id: number;
  product: Product;
  size: string | null;
  quantity: number;
  mrpPrice: number | null;
  sellingPrice: number | null;
}

export interface Order {
  id: number;
  orderStatus: string;
  paymentStatus: string;
  orderDate: string;
  deliverDate: string;
  totalMrpPrice: number;
  totalSellingPrice: number;
  discount: number | null;
  totalItem: number;
  paymentMethod: "RAZORPAY" | "STRIPE" | "CASH_ON_DELIVERY" | null;
  shippingAddress: OrderAddress | null;
  orderItems: OrderItem[];
}

type ApiRecord = Record<string, unknown>;

const asRecord = (value: unknown): ApiRecord =>
  value && typeof value === "object" ? (value as ApiRecord) : {};

const firstValue = (record: ApiRecord, ...keys: string[]): unknown => {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) return record[key];
  }
  return undefined;
};

const textValue = (value: unknown, fallback: string): string =>
  typeof value === "string" && value.trim() ? value : fallback;

const numberValue = (value: unknown, fallback = 0): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeProduct = (value: unknown): Product => {
  const product = asRecord(value);
  const category = asRecord(product.category);
  const images = Array.isArray(product.images)
    ? product.images.filter((image): image is string => typeof image === "string")
    : [];
  return {
    id: numberValue(product.id),
    title: textValue(product.title, "Product details unavailable"),
    description: textValue(product.description, ""),
    mrpPrice: numberValue(product.mrpPrice ?? product.mrp_price),
    sellingPrice: numberValue(product.sellingPrice ?? product.selling_price),
    quantity: numberValue(product.quantity),
    color: textValue(product.color, ""),
    images,
    numRatings: numberValue(product.numRatings ?? product.num_ratings),
    sizes: textValue(product.sizes, ""),
    category: Object.keys(category).length
      ? {
          categoryId: textValue(category.categoryId ?? category.category_id, ""),
          name: textValue(category.name, ""),
        }
      : null,
  };
};

const normalizeAddress = (value: unknown): OrderAddress | null => {
  if (!value || typeof value !== "object") return null;
  const address = asRecord(value);
  return {
    id: numberValue(address.id) || undefined,
    name: textValue(address.name, ""),
    mobile: textValue(address.mobile, ""),
    address: textValue(address.address, ""),
    locality: textValue(address.locality, ""),
    city: textValue(address.city, ""),
    state: textValue(address.state, ""),
    pincode: textValue(address.pincode ?? address.pinCode, ""),
  };
};

const normalizeOrder = (value: unknown): Order => {
  let order = asRecord(value);
  order = asRecord(firstValue(order, "order", "orderResponse", "data") ?? order);
  const id = numberValue(firstValue(order, "id", "orderId", "order_id"), NaN);
  if (!Number.isFinite(id)) {
    throw new Error("The server returned order details without an order ID.");
  }

  const rawItems = firstValue(order, "orderItems", "order_items", "items");
  const orderItems: OrderItem[] = Array.isArray(rawItems)
    ? rawItems.map((itemValue) => {
        const item = asRecord(itemValue);
        const rawProduct = firstValue(item, "product", "productResponse", "product_response");
        return {
          id: numberValue(item.id),
          product: normalizeProduct(rawProduct),
          size: typeof item.size === "string" ? item.size : null,
          quantity: numberValue(item.quantity, 1),
          mrpPrice: numberValue(item.mrpPrice ?? item.mrp_price, 0),
          sellingPrice: numberValue(item.sellingPrice ?? item.selling_price, 0),
        };
      })
    : [];
  const rawPaymentStatus = textValue(
    firstValue(order, "paymentStatus", "payment_status") ??
      firstValue(asRecord(order.paymentDetails ?? order.payment_details), "status"),
    "PENDING"
  ).toUpperCase();
  const rawPaymentMethod = textValue(
    firstValue(order, "paymentMethod", "payment_method"),
    ""
  ).toUpperCase();
  const allowedPaymentMethods = ["RAZORPAY", "STRIPE", "CASH_ON_DELIVERY"];

  return {
    id,
    orderStatus: textValue(
      firstValue(order, "orderStatus", "order_status", "status"),
      "STATUS UNAVAILABLE"
    ).toUpperCase(),
    paymentStatus: rawPaymentStatus,
    orderDate: textValue(firstValue(order, "orderDate", "order_date"), ""),
    deliverDate: textValue(firstValue(order, "deliverDate", "deliver_date"), ""),
    totalMrpPrice: numberValue(firstValue(order, "totalMrpPrice", "total_mrp_price")),
    totalSellingPrice: numberValue(
      firstValue(order, "totalSellingPrice", "total_selling_price")
    ),
    discount:
      firstValue(order, "discount") == null
        ? null
        : numberValue(order.discount),
    totalItem: numberValue(firstValue(order, "totalItem", "total_item")),
    paymentMethod: allowedPaymentMethods.includes(rawPaymentMethod)
      ? (rawPaymentMethod as Order["paymentMethod"])
      : null,
    shippingAddress: normalizeAddress(
      firstValue(order, "shippingAddress", "shipping_address")
    ),
    orderItems,
  };
};

export const getOrders = async (): Promise<Order[]> => {
  const { data } = await http.get<unknown>("/api/orders/user");
  const payload = Array.isArray(data)
    ? data
    : firstValue(asRecord(data), "orders", "content", "data");
  if (!Array.isArray(payload)) {
    throw new Error("The server returned an invalid orders list.");
  }
  return payload.map(normalizeOrder);
};

export const getOrder = async (orderId: string): Promise<Order> => {
  const { data } = await http.get<unknown>(`/api/orders/${orderId}`);
  return normalizeOrder(data);
};

export const cancelOrder = async (orderId: number): Promise<Order> => {
  const { data } = await http.put<unknown>(`/api/orders/${orderId}/cancel`);
  return normalizeOrder(data);
};
