import { FilterAlt } from "@mui/icons-material";
import {
  Alert,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  type SelectChangeEvent,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Box } from "@mui/system";
import React from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { price } from "../../../data/filter/price";
import { getProducts } from "../../../api/products";
import FilterSection from "./FilterSection";
import ProductCard from "./ProductCard";
import type { Product as ProductModel } from "../../../types/Product";

const Product = () => {
  const theme = useTheme();
  const isLarge = useMediaQuery(theme.breakpoints.up("lg"));
  const { categoryId } = useParams<{ categoryId: string }>();
  const [searchParams] = useSearchParams();
  const [sort, setSort] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [products, setProducts] = React.useState<ProductModel[]>([]);
  const [totalPages, setTotalPages] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [retry, setRetry] = React.useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const filterKey = searchParams.toString();

  React.useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams(filterKey);
    const selectedPrice = price.find(
      (item) => item.name === params.get("price")
    );
    setLoading(true);
    setError(null);
    getProducts(
      {
        category: categoryId,
        color: params.get("color") || undefined,
        minPrice: selectedPrice?.min.toString(),
        maxPrice: selectedPrice?.max?.toString(),
        sort: sort || undefined,
        pageNumber: page - 1,
      },
      controller.signal
    )
      .then((result) => {
        setProducts(result.content);
        setTotalPages(result.totalPages);
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          requestError instanceof Error
            ? requestError.message
            : "Unable to load products.";
        setProducts([]);
        setTotalPages(0);
        setError(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [categoryId, filterKey, page, retry, sort]);

  React.useEffect(() => {
    setPage(1);
  }, [categoryId, filterKey, sort]);

  const handleSortChange = (event: SelectChangeEvent<string>) => {
    setSort(event.target.value);
  };

  return (
    <div className="-z-10 mt-10">
      <div>
        <h1 className="text-3xl text-center font-bold text-gray-700 pb-5 px-9 uppercase space-x-2">
          {categoryId?.replace(/[-_]/g, " ") || "Products"}
        </h1>
      </div>
      <div className="lg:flex">
        <section className="filter_section hidden lg:block w-[20%]">
          <FilterSection />
        </section>
        <div className="w-full lg:w-[80%] space-y-5">
          <div className="flex justify-between items-center px-9 h-[40px]">
            <div className="relative w-[50%]">
              {!isLarge && (
                <IconButton
                  aria-label="Product filters"
                  aria-expanded={mobileFiltersOpen}
                  onClick={() => setMobileFiltersOpen((open) => !open)}
                >
                  <FilterAlt />
                </IconButton>
              )}
              {!isLarge && mobileFiltersOpen && (
                <Box className="absolute left-0 top-full z-10 max-h-[70vh] overflow-y-auto border bg-white shadow-lg">
                  <FilterSection />
                </Box>
              )}
            </div>
            <FormControl sx={{ width: "200px" }} size="small">
              <InputLabel id="product-sort-label">Sort</InputLabel>
              <Select
                labelId="product-sort-label"
                id="product-sort"
                value={sort}
                label="Sort"
                onChange={handleSortChange}
              >
                <MenuItem value="price_low">Price: Low to High</MenuItem>
                <MenuItem value="price_high">Price: High to Low</MenuItem>
              </Select>
            </FormControl>
          </div>
          <Divider />
          {loading ? (
            <div
               className="flex min-h-[300px] items-center justify-center"
               role="status"
               aria-label="Loading products"
            >
               <CircularProgress />
            </div>
          ) : error ? (
            <Alert
               severity="error"
               action={
                 <Button
                   color="inherit"
                   size="small"
                   onClick={() => setRetry((attempt) => attempt + 1)}
                 >
                   Retry
                 </Button>
               }
            >
               Products could not be loaded. {error}
            </Alert>
          ) : products.length === 0 ? (
            <div className="flex min-h-[300px] items-center justify-center text-gray-600">
               No products found.
            </div>
          ) : (
            <>
               <section className="products_section grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 px-5 justify-center">
                 {products.map((product) => (
                   <ProductCard key={product.id} product={product} />
                 ))}
               </section>
               {totalPages > 1 && (
                 <div className="flex justify-center items-center py-5">
                   <Pagination
                     count={totalPages}
                     page={page}
                     variant="outlined"
                     onChange={(_event, value) => setPage(value)}
                     color="primary"
                   />
                 </div>
               )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Product;
