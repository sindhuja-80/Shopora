import React, { useEffect, useState } from "react";
import { BrokenImage, Favorite, ModeComment } from "@mui/icons-material";
import { Button } from "@mui/material";
import { teal } from "@mui/material/colors";
import { useLocation, useNavigate } from "react-router-dom";
import { addWishlistItem } from "../../../api/wishlist";
import { getAuthRole } from "../../../api/authStorage";
import type { Product } from "../../../types/Product";
import "./ProductCard.css";

interface ProductCardProps {
  product?: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentImage, setCurrentImage] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [wishlistMessage, setWishlistMessage] = useState<string | null>(null);
  const images = product?.images ?? [];
  const productSlug = product?.title.trim().replace(/\s+/g, "-");

  const handleAddToWishlist = async () => {
    if (!product) return;
    if (getAuthRole() !== "ROLE_CUSTOMER") {
      navigate(`/account/login?next=${encodeURIComponent(location.pathname)}`);
      return;
    }

    try {
      await addWishlistItem(product.id);
      setWishlistMessage("Added to wishlist.");
    } catch (error) {
      setWishlistMessage(
        error instanceof Error ? error.message : "Unable to update wishlist."
      );
    }
  };

  useEffect(() => {
    if (!isHovered || images.length < 2) return;
    const interval = window.setInterval(() => {
      setCurrentImage((previousImage) => (previousImage + 1) % images.length);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [images.length, isHovered]);

  if (!product) {
    return (
      <div
        className="flex min-h-[350px] items-center justify-center px-4 text-center text-gray-500"
        role="status"
      >
        Product data is not available.
      </div>
    );
  }

  return (
    <div className="group px-4 relative w-[280px]">
      <div
        className="card"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {images.length > 0 ? (
          images.map((image, index) => (
            <img
              key={`${product.id}-${image}`}
              className="card-media object-top"
              src={image}
              alt={product.title}
              style={{
                transform: `translateX(${(index - currentImage) * 100}%)`,
              }}
            />
          ))
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-gray-100 text-gray-500">
            <BrokenImage />
            <span className="text-sm">Image unavailable</span>
          </div>
        )}
        {isHovered && (
          <div className="indicator flex flex-col items-center space-y-2">
            <div className="flex gap-3">
              <Button
                variant="contained"
                color="secondary"
                aria-label={`Add ${product.title} to wishlist`}
                onClick={() => void handleAddToWishlist()}
              >
                <Favorite sx={{ color: teal[500] }} />
              </Button>
              <Button
                variant="contained"
                color="secondary"
                aria-label={`View reviews for ${product.title}`}
                onClick={() => navigate(`/reviews/${product.id}`)}
              >
                <ModeComment sx={{ color: teal[500] }} />
              </Button>
            </div>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() =>
          navigate(
            `/product-details/${encodeURIComponent(
              product.category?.categoryId || "all"
            )}/${encodeURIComponent(productSlug ?? product.title)}/${product.id}`
          )
        }
        className="details w-full text-left pt-3 space-y-1 group-hover-effect rounded-md"
        aria-label={`View ${product.title}`}
      >
        <div className="name">
          <h2>{product.title}</h2>
          <p className="break-words whitespace-normal">{product.description}</p>
        </div>
        <div className="price flex items-center gap-3">
          <span className="font-semibold text-gray-800">
            ₹{product.sellingPrice.toLocaleString("en-IN")}
          </span>
          {product.mrpPrice > product.sellingPrice && (
            <>
              <span className="thin-line-through text-gray-400">
                ₹{product.mrpPrice.toLocaleString("en-IN")}
              </span>
              <span>
                {Math.round(
                  ((product.mrpPrice - product.sellingPrice) /
                    product.mrpPrice) *
                    100
                )}
                %
              </span>
            </>
          )}
        </div>
      </button>
      {wishlistMessage && (
        <p className="mt-1 text-xs text-gray-600" role="status">
          {wishlistMessage}
        </p>
      )}
    </div>
  );
};

export default ProductCard;
