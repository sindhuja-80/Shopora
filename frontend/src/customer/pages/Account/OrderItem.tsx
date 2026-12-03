import { ElectricBolt } from "@mui/icons-material";
import { Avatar } from "@mui/material";
import React from "react";
import { teal } from "@mui/material/colors";
import { useNavigate } from "react-router-dom";
import type { Order } from "../../../api/orders";

const OrderItem = ({ order }: { order: Order }) => {
  const navigate = useNavigate();
  const firstItem = order.orderItems[0];
  const product = firstItem?.product;

  return (
    <button
      type="button"
      onClick={() => navigate(`/account/orders/${order.id}`)}
      className="w-full space-y-4 rounded-md border bg-white p-5 text-left text-sm"
    >
      <div className="flex items-center gap-2">
        <Avatar sizes="small" sx={{ bgcolor: teal[500] }}>
          <ElectricBolt />
        </Avatar>
        <div>
          <h2 className="font-bold text-primary-color">
            {order.orderStatus.replace(/_/g, " ")}
          </h2>
          <p>
            {order.orderDate
              ? `Order placed ${new Date(order.orderDate).toLocaleDateString("en-IN")}`
              : "Order date unavailable"}
          </p>
        </div>
      </div>
      {product && (
        <div className="flex gap-3 bg-teal-50 p-4">
          {product.images[0] ? (
            <img
              className="h-[70px] w-[70px] object-contain"
              src={product.images[0]}
              alt={product.title}
            />
          ) : (
            <div className="flex h-[70px] w-[70px] items-center justify-center bg-gray-100 text-xs">
              No image
            </div>
          )}
          <div>
            <h3 className="font-semibold">{product.title}</h3>
            <p className="line-clamp-2 text-gray-600">{product.description}</p>
            <p className="mt-1 font-bold">
              ₹{order.totalSellingPrice.toLocaleString("en-IN")}
            </p>
            {firstItem.size && (
              <span className="text-sm text-gray-600">Size: {firstItem.size}</span>
            )}
          </div>
        </div>
      )}
      <p className="text-xs font-medium text-teal-700">
        View order tracking and cancellation options
      </p>
    </button>
  );
};

export default OrderItem;
