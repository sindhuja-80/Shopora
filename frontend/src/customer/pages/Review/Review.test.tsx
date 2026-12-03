import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { getProduct } from "../../../api/products";
import { getProductReviews } from "../../../api/reviews";
import Review from "./Review";

jest.mock("../../../api/products", () => ({
  getProduct: jest.fn(),
}));
jest.mock("../../../api/reviews", () => ({
  createProductReview: jest.fn(),
  getProductReviews: jest.fn(),
}));

test("loads product 302 and its real review data instead of placeholder content", async () => {
  jest.mocked(getProduct).mockResolvedValue({
    id: 302,
    title: "Archive Demo Jeans",
    description: "Straight fit denim",
    mrpPrice: 1999,
    sellingPrice: 999,
    quantity: 5,
    color: "Blue",
    images: [],
    numRatings: 1,
    category: { categoryId: "jeans", name: "Jeans" },
  });
  jest.mocked(getProductReviews).mockResolvedValue([
    {
      id: 51,
      reviewText: "Comfortable and true to size.",
      rating: "5",
      productImages: [],
      createdAt: "2026-11-12T10:00:00",
      user: { fullName: "A Shopora Customer" },
    },
  ]);

  render(
    <MemoryRouter initialEntries={["/reviews/302"]}>
      <Routes>
        <Route path="/reviews/:productId" element={<Review />} />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByText("Archive Demo Jeans")).toBeInTheDocument();
  expect(screen.getByText("Comfortable and true to size.")).toBeInTheDocument();
  expect(getProduct).toHaveBeenCalledWith("302", expect.any(AbortSignal));
  expect(getProductReviews).toHaveBeenCalledWith("302", expect.any(AbortSignal));
});
