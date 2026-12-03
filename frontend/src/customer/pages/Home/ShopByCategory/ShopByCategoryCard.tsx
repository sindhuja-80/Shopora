import React from "react";
import { Link } from "react-router-dom";
import type { HomeCategory } from "../../../../api/admin";
import "./ShopByCategory.css";

const ShopByCategoryCard = ({ category }: { category: HomeCategory }) => (
  <Link
    to={`/products/${encodeURIComponent(category.categoryId)}`}
    className="group flex cursor-pointer flex-col items-center justify-center gap-3 text-center"
  >
    <div className="custom-border h-[150px] w-[150px] rounded-full bg-primary-color lg:h-[249px] lg:w-[249px]">
      <img
        className="h-full w-full rounded-full object-cover object-top transition-transform duration-700 group-hover:scale-95"
        src={category.image}
        alt={category.name}
        loading="lazy"
      />
    </div>
    <h2>{category.name}</h2>
  </Link>
);

export default ShopByCategoryCard;
