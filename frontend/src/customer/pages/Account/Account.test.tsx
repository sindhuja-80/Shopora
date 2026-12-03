import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { storeAuth, getAuthToken } from "../../../api/authStorage";
import { getOrders } from "../../../api/orders";
import Account from "./Account";

jest.mock("../../../api/orders", () => ({
  getOrders: jest.fn(),
}));

test("requires confirmation before signing out from the account page", async () => {
  storeAuth("customer-token", "ROLE_CUSTOMER");
  jest.mocked(getOrders).mockResolvedValue([]);

  render(
    <MemoryRouter initialEntries={["/account/orders"]}>
      <Routes>
        <Route path="/account/*" element={<Account />} />
      </Routes>
    </MemoryRouter>
  );

  fireEvent.click(screen.getByText("Sign out", { selector: "p" }));
  expect(screen.getByText("Sign out of Shopora?")).toBeInTheDocument();
  expect(getAuthToken()).toBe("customer-token");

  fireEvent.click(screen.getByRole("button", { name: "Stay signed in" }));
  expect(getAuthToken()).toBe("customer-token");

  fireEvent.click(screen.getByText("Sign out", { selector: "p" }));
  fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
  expect(getAuthToken()).toBeNull();
});
