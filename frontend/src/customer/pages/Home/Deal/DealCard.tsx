import React from "react";
import { Link } from "react-router-dom";
import type { Deal as DealModel } from "../../../../api/admin";

const DealCard = ({ deal }: { deal: DealModel }) => (
  <Link
    to={`/products/${encodeURIComponent(deal.category.categoryId)}`}
    className="block w-[13rem] cursor-pointer"
  >
    <img
      className="h-[13rem] w-full border-x-[7px] border-t-[7px] border-pink-600 object-cover object-top"
      src={deal.category.image}
      alt={deal.category.name}
      loading="lazy"
    />
    <div className="border-4 border-black bg-black p-2 text-center text-white">
      <p className="text-lg font-semibold">{deal.category.name}</p>
      <p className="text-2xl font-bold">{deal.discount}% OFF</p>
      <p className="text-lg">Shop now</p>
    </div>
  </Link>
);

export default DealCard;
