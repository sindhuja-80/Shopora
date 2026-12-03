import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { cancelOrder, getOrder, type Order } from "../../../api/orders";
import OrderDetails from "./OrderDetails";

jest.mock("../../../api/orders", () => ({
  cancelOrder: jest.fn(),
  getOrder: jest.fn(),
}));

const order: Order = {
  id: 8,
  orderStatus: "PLACED",
  paymentStatus: "PENDING",
  orderDate: "2026-11-12T10:00:00",
  deliverDate: "2026-11-19T10:00:00",
  totalMrpPrice: 1000,
  totalSellingPrice: 800,
  discount: 200,
  totalItem: 1,
  paymentMethod: "CASH_ON_DELIVERY",
  shippingAddress: null,
  orderItems: [],
};

test("shows order tracking and asks for confirmation before cancellation", async () => {
  jest.mocked(getOrder).mockResolvedValue(order);
  jest.mocked(cancelOrder).mockResolvedValue({
    ...order,
    orderStatus: "CANCELLED",
  });

  render(
    <MemoryRouter initialEntries={["/account/orders/8"]}>
      <Routes>
        <Route path="/account/orders/:orderId" element={<OrderDetails />} />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByText("Track your order")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Cancel order" }));
  expect(screen.getByText("Cancel this order?")).toBeInTheDocument();
  expect(cancelOrder).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "Confirm cancellation" }));
  await waitFor(() => expect(cancelOrder).toHaveBeenCalledWith(8));
});
