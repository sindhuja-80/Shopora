import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import * as productsApi from "./api/products";
import App from "./App";

jest.mock("./api/products", () => ({
  ...jest.requireActual("./api/products"),
  getProducts: jest.fn(),
}));

beforeEach(() => {
  jest.spyOn(productsApi, "getProducts").mockResolvedValue({
    content: [],
    totalPages: 0,
    totalElements: 0,
    pageNumber: 0,
    pageSize: 10,
    empty: true,
  });
});

test("renders the Shopora storefront", async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );
  expect(
    await screen.findByRole("heading", { name: /featured products/i })
  ).toBeInTheDocument();
});
