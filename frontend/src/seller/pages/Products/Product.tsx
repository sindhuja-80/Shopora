import { Add } from "@mui/icons-material";
import {
  Alert,
  Button,
  CircularProgress,
} from "@mui/material";
import React from "react";
import { useNavigate } from "react-router-dom";
import http from "../../../api/http";
import type { Product as ProductModel } from "../../../types/Product";

const Product = () => {
  const navigate = useNavigate();
  const [products, setProducts] = React.useState<ProductModel[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<number | null>(null);
  const [cleaningImages, setCleaningImages] = React.useState(false);

  const loadProducts = React.useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await http.get<ProductModel[]>("/sellers/products", {
        signal,
      });
      setProducts(response.data);
    } catch (requestError) {
      if (signal?.aborted) return;
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load your products."
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    void loadProducts(controller.signal);
    return () => controller.abort();
  }, [loadProducts]);

  const handleDelete = async (productId: number) => {
    setDeletingId(productId);
    setError(null);
    try {
      await http.delete(`/sellers/products/${productId}`);
      setProducts((current) => current.filter((product) => product.id !== productId));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to delete this product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteProductsWithoutImages = async () => {
    const productsWithoutImages = products.filter(
      (product) => product.images.length === 0
    );
    if (
      productsWithoutImages.length === 0 ||
      !window.confirm(
        `Permanently remove ${productsWithoutImages.length} product(s) without photos?`
      )
    ) {
      return;
    }

    setCleaningImages(true);
    setError(null);
    const deletedIds: number[] = [];
    const failedProducts: string[] = [];

    for (const product of productsWithoutImages) {
      try {
        await http.delete(`/sellers/products/${product.id}`);
        deletedIds.push(product.id);
      } catch (requestError: unknown) {
        const reason =
          requestError instanceof Error ? requestError.message : "request failed";
        failedProducts.push(`${product.title} (${reason})`);
      }
    }

    setProducts((current) =>
      current.filter((product) => !deletedIds.includes(product.id))
    );
    if (failedProducts.length > 0) {
      setError(
        `${deletedIds.length} product(s) removed. Could not remove: ${failedProducts.join("; ")}.`
      );
    }
    setCleaningImages(false);
  };

  const productsWithoutImages = products.filter(
    (product) => product.images.length === 0
  );

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Your products</h1>
        <div className="flex flex-wrap gap-2">
          {productsWithoutImages.length > 0 && (
            <Button
              variant="outlined"
              color="error"
              disabled={cleaningImages || deletingId !== null}
              onClick={() => void handleDeleteProductsWithoutImages()}
            >
              {cleaningImages
                ? "Removing..."
                : `Remove products without photos (${productsWithoutImages.length})`}
            </Button>
          )}
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate("/seller/add-product")}
          >
            Add product
          </Button>
        </div>
      </header>

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadProducts()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="flex min-h-48 items-center justify-center" role="status">
          <CircularProgress />
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-md border p-8 text-center text-gray-600">
          You have not added any products yet.
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <article
              key={product.id}
              className="flex items-center gap-4 rounded-md border p-4"
            >
              {product.images[0] ? (
                <img
                  src={product.images[0]}
                  alt={product.title}
                  className="h-20 w-20 rounded object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded bg-gray-100 text-xs text-gray-500">
                  No image
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-semibold">{product.title}</h2>
                <p className="text-sm text-gray-600">
                  ₹{product.sellingPrice.toLocaleString("en-IN")} · Stock:{" "}
                  {product.quantity}
                </p>
              </div>
              <Button
                aria-label={`Delete ${product.title}`}
                color="error"
                disabled={deletingId === product.id || cleaningImages}
                onClick={() => void handleDelete(product.id)}
              >
                {deletingId === product.id ? (
                  <CircularProgress size={20} />
                ) : (
                  "Remove"
                )}
              </Button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default Product;
