import React from "react";
import { Avatar, Rating } from "@mui/material";
import type { ProductReview } from "../../../api/reviews";

const ReviewCard = ({ review }: { review: ProductReview }) => {
  const reviewer = review.user?.fullName?.trim() || "Shopora customer";
  const initials = reviewer
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
  const rating = Number(review.rating);

  return (
    <article className="flex gap-4 border-b pb-5">
      <Avatar sx={{ bgcolor: "#0f766e" }}>{initials}</Avatar>
      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <p className="font-semibold">{reviewer}</p>
          <p className="text-sm text-gray-500">
            {new Date(review.createdAt).toLocaleDateString("en-IN")}
          </p>
        </div>
        <Rating readOnly value={Number.isFinite(rating) ? rating : 0} />
        <p className="whitespace-pre-wrap break-words">{review.reviewText}</p>
        {(review.productImages ?? []).length > 0 && (
          <div className="flex flex-wrap gap-2">
            {review.productImages?.map((image) => (
              <img
                key={image}
                src={image}
                alt="Customer review"
                className="h-20 w-20 rounded object-cover"
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
};

export default ReviewCard;
