import React from "react";
import { Alert, CircularProgress } from "@mui/material";
import { Link } from "react-router-dom";
import {
  getPublicHomeCategories,
  type HomeCategory,
} from "../../../api/admin";

const CategoryGrid = () => {
  const [categories, setCategories] = React.useState<HomeCategory[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    getPublicHomeCategories("GRID", controller.signal)
      .then(setCategories)
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load home page categories."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  if (loading) {
    return <div className="flex justify-center py-8" role="status"><CircularProgress size={24} /></div>;
  }
  if (error) return <Alert severity="error">{error}</Alert>;
  if (categories.length === 0) return null;

  return (
    <div className="grid gap-4 px-5 sm:grid-cols-2 lg:grid-cols-3 lg:px-20">
      {categories.map((category) => (
        <Link
          key={category.id}
          to={`/products/${encodeURIComponent(category.categoryId)}`}
          className="group relative h-64 overflow-hidden rounded-md"
          aria-label={`Shop ${category.name}`}
        >
          <img
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            src={category.image}
            alt={category.name}
            loading="lazy"
          />
          <span className="absolute inset-x-0 bottom-0 bg-black/60 p-3 text-center font-semibold text-white">
            {category.name}
          </span>
        </Link>
      ))}
    </div>
  );
};

export default CategoryGrid;
