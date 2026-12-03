import React from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import {
  deleteProductWithoutImages,
  getProductsWithoutImages,
  type AdminPhotoLessProduct,
} from "../../../api/admin";

const AdminPhotoLessProducts = () => {
  const [products, setProducts] = React.useState<AdminPhotoLessProduct[]>([]);
  const [selectedProduct, setSelectedProduct] =
    React.useState<AdminPhotoLessProduct | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadProducts = React.useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      setProducts(await getProductsWithoutImages(signal));
    } catch (requestError) {
      if (signal?.aborted) return;
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load products without photos."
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

  const removeProduct = async () => {
    if (!selectedProduct) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteProductWithoutImages(selectedProduct.id);
      setProducts((current) =>
        current.filter((product) => product.id !== selectedProduct.id)
      );
      setSelectedProduct(null);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to delete this product."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">Products without photos</h1>
        <p className="mt-1 text-sm text-gray-600">
          Review products without a valid public photo. Deletion is permanent.
        </p>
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
          All products have valid photos.
        </div>
      ) : (
        <TableContainer component={Paper}>
          <Table aria-label="Products without photos">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Product</TableCell>
                <TableCell>Seller</TableCell>
                <TableCell>Category</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>{product.id}</TableCell>
                  <TableCell>{product.title}</TableCell>
                  <TableCell>{product.seller?.sellerName ?? "Unassigned"}</TableCell>
                  <TableCell>{product.category?.name ?? "—"}</TableCell>
                  <TableCell align="right">
                    <Button
                      color="error"
                      disabled={deleting}
                      onClick={() => setSelectedProduct(product)}
                    >
                      Remove
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={selectedProduct !== null}
        onClose={() => {
          if (!deleting) setSelectedProduct(null);
        }}
      >
        <DialogTitle>Remove product without a photo?</DialogTitle>
        <DialogContent>
          This permanently removes{" "}
          <strong>{selectedProduct?.title}</strong>. This cannot be undone.
          Matching customer cart entries will also be removed. Products linked
          to order history or wishlists must be retained.
        </DialogContent>
        <DialogActions>
          <Button
            disabled={deleting}
            onClick={() => setSelectedProduct(null)}
          >
            Keep product
          </Button>
          <Button
            color="error"
            disabled={deleting}
            onClick={() => void removeProduct()}
          >
            {deleting ? <CircularProgress size={20} /> : "Remove"}
          </Button>
        </DialogActions>
      </Dialog>
    </section>
  );
};

export default AdminPhotoLessProducts;
