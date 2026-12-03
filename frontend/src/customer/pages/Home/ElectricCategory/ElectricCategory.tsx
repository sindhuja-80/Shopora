import React from "react";
import { Alert, CircularProgress } from "@mui/material";
import {
  getPublicHomeCategories,
  type HomeCategory,
} from "../../../../api/admin";
import ElectricCategoryCard from "./ElectricCategoryCard";

const ElectricCategory = () => {
  const [categories, setCategories] = React.useState<HomeCategory[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    getPublicHomeCategories("ELECTRIC_CATEGORIES", controller.signal)
      .then(setCategories)
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load categories."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  if (loading) {
    return <div className="flex justify-center py-5" role="status"><CircularProgress size={24} /></div>;
  }
  if (error) return <Alert severity="error">{error}</Alert>;
  if (categories.length === 0) return null;

  return (
    <div className="flex flex-wrap justify-between gap-5 border-b px-5 py-5 lg:px-20">
      {categories.map((category) => (
        <ElectricCategoryCard key={category.id} category={category} />
      ))}
    </div>
  );
};

export default ElectricCategory;
