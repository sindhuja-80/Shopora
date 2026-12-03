import { getOrder } from "./orders";
import http from "./http";

jest.mock("./http", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    put: jest.fn(),
  },
}));

test("normalizes order status and payment fields from wrapped or legacy API payloads", async () => {
  jest.mocked(http.get).mockResolvedValue({
    data: {
      data: {
        order_id: 102,
        status: "confirmed",
        payment_status: "completed",
        payment_method: "stripe",
        order_date: "2026-11-12T10:00:00",
        total_selling_price: 400,
        items: [
          {
            id: 501,
            quantity: 1,
            product: {
              id: 302,
              title: "Demo jeans",
              images: [],
              category: null,
            },
          },
        ],
      },
    },
  });

  const order = await getOrder("102");

  expect(order).toMatchObject({
    id: 102,
    orderStatus: "CONFIRMED",
    paymentStatus: "COMPLETED",
    paymentMethod: "STRIPE",
    totalSellingPrice: 400,
    orderItems: [
      {
        product: {
          title: "Demo jeans",
          description: "",
          category: null,
        },
      },
    ],
  });
  expect(order.orderDate).not.toContain("undefined");
});

