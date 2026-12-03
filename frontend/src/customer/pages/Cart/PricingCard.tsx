import { Divider } from "@mui/material";
import React from "react";
import type { Cart } from "../../../api/cart";

interface PricingCardProps {
  cart?: Cart | null;
}

const PricingCard = ({ cart }: PricingCardProps) => {
  const saved = Math.max(
    0,
    (cart?.totalMrpPrice ?? 0) - (cart?.totalSellingPrice ?? 0)
  );

  return (
    <>
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <span>Subtotal</span>
          <span>₹{(cart?.totalMrpPrice ?? 0).toLocaleString("en-IN")}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Discount</span>
          <span className="text-green-700">
            −₹{saved.toLocaleString("en-IN")}
          </span>
        </div>
        {(cart?.couponDiscountAmount ?? 0) > 0 && (
          <div className="flex items-center justify-between">
            <span>Coupon ({cart?.couponCode})</span>
            <span className="text-green-700">
              −₹{(cart?.couponDiscountAmount ?? 0).toLocaleString("en-IN")}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span>Shipping</span>
          <span>Free</span>
        </div>
      </div>
      <Divider />
      <div className="flex items-center justify-between p-5 font-semibold">
        <span>Total</span>
        <span>
          ₹{(cart?.totalSellingPrice ?? 0).toLocaleString("en-IN")}
        </span>
      </div>
    </>
  );
};

export default PricingCard;
