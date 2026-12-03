import React from "react";
import { Link } from "react-router-dom";
import type { HomeCategory } from "../../../../api/admin";

const ElectricCategoryCard = ({ category }: { category: HomeCategory }) => (
  <Link
    to={`/products/${encodeURIComponent(category.categoryId)}`}
    className="flex min-w-20 flex-col items-center gap-2 text-center"
  >
    <img
      src={category.image}
      alt={category.name}
      className="h-14 w-14 rounded-full object-cover"
      loading="lazy"
    />
    <span className="text-sm font-medium">{category.name}</span>
  </Link>
);

export default ElectricCategoryCard;
