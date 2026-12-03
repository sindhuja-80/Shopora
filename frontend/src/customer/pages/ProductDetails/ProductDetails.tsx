import {
  Add,
  AddShoppingCart,
  FavoriteBorder,
  Remove,
} from "@mui/icons-material";
import {
  Alert,
  Button,
  CircularProgress,
  Divider,
} from "@mui/material";
import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { addCartItem } from "../../../api/cart";
import { getAuthRole } from "../../../api/authStorage";
import { getProduct } from "../../../api/products";
import { addWishlistItem } from "../../../api/wishlist";
import type { Product } from "../../../types/Product";

const ProductDetails = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [product, setProduct] = React.useState<Product | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [quantity, setQuantity] = React.useState(1);
  const [currentImage, setCurrentImage] = React.useState(0);
  const [addingToCart, setAddingToCart] = React.useState(false);

  React.useEffect(() => {
    const controller = new AbortController();
    if (!productId) {
      setError("Product was not found.");
      setLoading(false);
      return () => controller.abort();
    }

    setLoading(true);
    setError(null);
    getProduct(productId, controller.signal)
      .then((result) => {
        setProduct(result);
        setQuantity(result.quantity > 0 ? 1 : 0);
        setCurrentImage(0);
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load this product."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [productId]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (getAuthRole() !== "ROLE_CUSTOMER") {
      navigate(`/account/login?next=${encodeURIComponent(location.pathname)}`);
      return;
    }

    setAddingToCart(true);
    setFeedback(null);
    try {
      await addCartItem(product.id, quantity, product.sizes);
      setFeedback("Added to your bag.");
    } catch (requestError) {
      setFeedback(
        requestError instanceof Error
          ? requestError.message
          : "Unable to add this product to your bag."
      );
    } finally {
      setAddingToCart(false);
    }
  };

  const handleAddToWishlist = async () => {
    if (!product) return;
    if (getAuthRole() !== "ROLE_CUSTOMER") {
      navigate(`/account/login?next=${encodeURIComponent(location.pathname)}`);
      return;
    }

    try {
      await addWishlistItem(product.id);
      setFeedback("Added to your wishlist.");
    } catch (requestError) {
      setFeedback(
        requestError instanceof Error
          ? requestError.message
          : "Unable to add this product to your wishlist."
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status">
        <CircularProgress />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-12">
        <Alert severity="error">{error ?? "Product was not found."}</Alert>
      </div>
    );
  }

  const discount =
    product.mrpPrice > 0
      ? Math.round(
          ((product.mrpPrice - product.sellingPrice) / product.mrpPrice) * 100
        )
      : 0;
  const images = product.images;

  return (
    <main className="px-5 py-10 lg:px-20">
      {feedback && (
        <Alert
          className="mb-5"
          severity={feedback.startsWith("Added to") ? "success" : "error"}
          onClose={() => setFeedback(null)}
        >
          {feedback}
        </Alert>
      )}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <section className="flex flex-col gap-4 sm:flex-row">
          {images.length > 1 && (
            <div className="flex gap-2 overflow-auto sm:flex-col">
              {images.map((image, index) => (
                <button
                  type="button"
                  key={`${product.id}-${image}`}
                  onClick={() => setCurrentImage(index)}
                  aria-label={`Show product image ${index + 1}`}
                  aria-pressed={currentImage === index}
                  className={`shrink-0 rounded border p-1 ${
                    currentImage === index ? "border-teal-600" : "border-gray-200"
                  }`}
                >
                  <img
                    className="h-16 w-16 object-contain"
                    src={image}
                    alt=""
                  />
                </button>
              ))}
            </div>
          )}
          {images.length > 0 ? (
            <img
              src={images[currentImage] ?? images[0]}
              alt={product.title}
              className="max-h-[600px] min-h-72 w-full rounded-md object-contain"
            />
          ) : (
            <div className="flex min-h-72 w-full items-center justify-center rounded-md bg-gray-100 text-gray-500">
              Image unavailable
            </div>
          )}
        </section>

        <section className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-primary-color">
              {product.title}
            </h1>
            <p className="mt-2 text-lg font-medium text-gray-600">
              {product.description}
            </p>
            <p className="mt-2 text-sm text-gray-500">
              {product.numRatings} ratings
            </p>
          </div>

          <Divider />

          <div>
            <div className="flex items-center gap-3 text-2xl">
              <span className="font-semibold">
                ₹{product.sellingPrice.toLocaleString("en-IN")}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-base text-gray-400 line-through">
                    ₹{product.mrpPrice.toLocaleString("en-IN")}
                  </span>
                  <span className="text-base font-bold text-primary-color">
                    {discount}% off
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-sm text-gray-600">
              {product.quantity > 0
                ? `${product.quantity} available`
                : "Currently out of stock"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-medium">Quantity</span>
            <Button
              variant="outlined"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            >
              <Remove />
            </Button>
            <span aria-live="polite">{quantity}</span>
            <Button
              variant="outlined"
              aria-label="Increase quantity"
              disabled={quantity >= product.quantity}
              onClick={() =>
                setQuantity((value) => Math.min(product.quantity, value + 1))
              }
            >
              <Add />
            </Button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              fullWidth
              variant="contained"
              startIcon={<AddShoppingCart />}
              disabled={product.quantity < 1 || addingToCart}
              onClick={() => void handleAddToCart()}
              sx={{ py: "1rem" }}
            >
              {addingToCart ? "Adding..." : "Add to bag"}
            </Button>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<FavoriteBorder />}
              onClick={() => void handleAddToWishlist()}
              sx={{ py: "1rem" }}
            >
              Add to wishlist
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
};

export default ProductDetails;
