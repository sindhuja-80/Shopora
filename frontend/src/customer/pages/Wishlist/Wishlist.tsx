import { Alert, Button, CircularProgress } from "@mui/material";
import React from "react";
import { useNavigate } from "react-router-dom";
import { addCartItem } from "../../../api/cart";
import { getWishlist, removeWishlistItem } from "../../../api/wishlist";
import { useCustomerAuth } from "../../../api/useCustomerAuth";
import type { Product } from "../../../types/Product";

const Wishlist = () => {
  const navigate = useNavigate();
  const isCustomer = useCustomerAuth();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(isCustomer);
  const [error, setError] = React.useState<string | null>(null);

  const loadWishlist = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProducts(await getWishlist());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load your wishlist."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (isCustomer) void loadWishlist();
  }, [isCustomer, loadWishlist]);

  const removeProduct = async (productId: number) => {
    setError(null);
    try {
      await removeWishlistItem(productId);
      setProducts((current) => current.filter((product) => product.id !== productId));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to remove this product."
      );
    }
  };

  const addProductToCart = async (product: Product) => {
    if (!isCustomer) {
      navigate(`/account/login?next=${encodeURIComponent("/wishlist")}`);
      return;
    }
    try {
      await addCartItem(product.id, 1, product.sizes);
      navigate("/cart");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to add this product to your bag."
      );
    }
  };

  if (!isCustomer) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        <Alert
          severity="info"
          action={
            <Button color="inherit" onClick={() => navigate("/account/login?next=%2Fwishlist")}>
              Sign in
            </Button>
          }
        >
          Sign in to view your wishlist.
        </Alert>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-10 sm:px-10 lg:px-20">
      <h1 className="mb-5 text-2xl font-bold">Wishlist</h1>
      {error && (
        <Alert
          className="mb-5"
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadWishlist()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center" role="status">
          <CircularProgress />
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-md border p-10 text-center text-gray-600">
          Your wishlist is empty.
        </div>
      ) : (
        <div className="grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <article key={product.id} className="w-full max-w-[280px]">
              <button
                type="button"
                className="w-full text-left"
                onClick={() =>
                  navigate(
                    `/product-details/${encodeURIComponent(
                      product.category?.categoryId || "all"
                    )}/${encodeURIComponent(product.title.replace(/\s+/g, "-"))}/${product.id}`
                  )
                }
              >
                {product.images[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.title}
                    className="h-64 w-full object-contain"
                  />
                ) : (
                  <div className="flex h-64 items-center justify-center bg-gray-100 text-gray-500">
                    Image unavailable
                  </div>
                )}
                <h2 className="mt-3 font-semibold">{product.title}</h2>
                <p className="line-clamp-2 text-sm text-gray-600">
                  {product.description}
                </p>
                <p className="mt-2 font-semibold">
                  ₹{product.sellingPrice.toLocaleString("en-IN")}
                </p>
              </button>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="contained"
                  fullWidth
                  disabled={product.quantity < 1}
                  onClick={() => void addProductToCart(product)}
                >
                  Add to bag
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => void removeProduct(product.id)}
                >
                  Remove
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default Wishlist;
