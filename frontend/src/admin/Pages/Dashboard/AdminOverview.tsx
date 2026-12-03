import React from "react";
import {
  AddPhotoAlternate,
  Inventory2,
  LocalOffer,
  People,
  Storefront,
} from "@mui/icons-material";
import { Alert, Button, Card, CardContent, CircularProgress } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { getAdminSellers, getAvailableCoupons, getProductsWithoutImages } from "../../../api/admin";
import { getProducts } from "../../../api/products";
import type { Product } from "../../../types/Product";

const AdminOverview = () => {
  const navigate = useNavigate();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [metrics, setMetrics] = React.useState({
    products: 0,
    sellers: 0,
    coupons: 0,
    missingPhotos: 0,
  });
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getProducts({ pageNumber: 0 }, controller.signal),
      getAdminSellers(undefined, controller.signal),
      getAvailableCoupons(controller.signal),
      getProductsWithoutImages(controller.signal),
    ])
      .then(([productPage, sellers, coupons, productsWithoutPhotos]) => {
        setProducts(productPage.content.slice(0, 8));
        setMetrics({
          products: productPage.totalElements,
          sellers: sellers.filter((seller) => seller.accountStatus === "ACTIVE").length,
          coupons: coupons.length,
          missingPhotos: productsWithoutPhotos.length,
        });
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load the admin dashboard."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const cards = [
    { label: "Products in catalog", value: metrics.products, icon: <Inventory2 />, path: "/admin/add-product", action: "Add product" },
    { label: "Active sellers", value: metrics.sellers, icon: <Storefront />, path: "/admin/sellers", action: "Manage sellers" },
    { label: "Active coupons", value: metrics.coupons, icon: <LocalOffer />, path: "/admin/coupons", action: "Manage coupons" },
    { label: "Products needing photos", value: metrics.missingPhotos, icon: <AddPhotoAlternate />, path: "/admin/products-without-photos", action: "Review photos" },
  ];

  return (
    <main className="space-y-7">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-teal-900 via-teal-700 to-cyan-600 px-6 py-8 text-white shadow-lg sm:px-9">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-100">
              Shopora store control
            </p>
            <h1 className="mt-2 text-3xl font-bold">Admin dashboard</h1>
            <p className="mt-2 text-teal-50">
              Manage the catalog, sellers, promotions, and storefront imagery from one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="contained"
              onClick={() => navigate("/admin/add-product")}
              sx={{ bgcolor: "white", color: "#0f766e", "&:hover": { bgcolor: "#f0fdfa" } }}
            >
              Add product
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate("/admin/home-grid")}
              sx={{ color: "white", borderColor: "rgba(255,255,255,.7)" }}
            >
              Update storefront photos
            </Button>
          </div>
        </div>
      </section>

      {error && <Alert severity="error">{error}</Alert>}
      {loading ? (
        <div className="flex min-h-48 items-center justify-center" role="status">
          <CircularProgress />
        </div>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <Card key={card.label} variant="outlined" className="rounded-xl">
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-teal-50 p-2 text-teal-700">
                      {card.icon}
                    </span>
                    <span className="text-xs text-gray-500">Live data</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">{card.label}</p>
                    <p className="mt-1 text-3xl font-bold text-gray-800">{card.value}</p>
                  </div>
                  <Button size="small" onClick={() => navigate(card.path)}>
                    {card.action}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </section>

          <section className="grid gap-6 xl:grid-cols-3">
            <div className="rounded-xl border bg-white p-5 shadow-sm xl:col-span-2">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">Catalog preview</h2>
                  <p className="text-sm text-gray-500">Latest products from the live catalog</p>
                </div>
                <Button variant="contained" onClick={() => navigate("/admin/add-product")}>
                  Add product
                </Button>
              </div>
              {products.length ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {products.map((product) => (
                    <article key={product.id} className="overflow-hidden rounded-lg border">
                      {product.images[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className="h-36 w-full bg-gray-50 object-contain p-2"
                        />
                      ) : (
                        <div className="flex h-36 items-center justify-center bg-gray-100 text-xs text-gray-500">
                          Add a product photo
                        </div>
                      )}
                      <div className="p-3">
                        <p className="line-clamp-2 min-h-10 text-sm font-medium">{product.title}</p>
                        <p className="mt-1 text-sm text-teal-700">
                          ₹{product.sellingPrice.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg bg-gray-50 p-8 text-center">
                  <Inventory2 className="text-gray-400" />
                  <p className="mt-2 font-medium">The catalog is empty</p>
                  <Button className="mt-2" onClick={() => navigate("/admin/add-product")}>
                    Add your first product
                  </Button>
                </div>
              )}
            </div>

            <aside className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold">Storefront actions</h2>
              <p className="mt-1 text-sm text-gray-500">
                Keep offers and product imagery up to date.
              </p>
              <div className="mt-4 space-y-3">
                <Button fullWidth variant="outlined" startIcon={<People />} onClick={() => navigate("/admin/sellers")}>
                  Review sellers
                </Button>
                <Button fullWidth variant="outlined" startIcon={<LocalOffer />} onClick={() => navigate("/admin/add-coupon")}>
                  Create customer coupon
                </Button>
                <Button fullWidth variant="outlined" startIcon={<AddPhotoAlternate />} onClick={() => navigate("/admin/home-grid")}>
                  Add homepage photos
                </Button>
                <Button fullWidth variant="outlined" startIcon={<Inventory2 />} onClick={() => navigate("/admin/products-without-photos")}>
                  Review product photos
                </Button>
              </div>
            </aside>
          </section>
        </>
      )}
    </main>
  );
};

export default AdminOverview;
