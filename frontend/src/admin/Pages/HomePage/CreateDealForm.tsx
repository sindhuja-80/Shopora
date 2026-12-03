import React from "react";
import {
  Alert,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import {
  createDeal,
  getHomeCategories,
  type HomeCategory,
} from "../../../api/admin";

const CreateDealForm = () => {
  const [discount, setDiscount] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [categories, setCategories] = React.useState<HomeCategory[]>([]);
  const [loadingCategories, setLoadingCategories] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    getHomeCategories("DEALS", controller.signal)
      .then(setCategories)
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load deal categories."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingCategories(false);
      });
    return () => controller.abort();
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      await createDeal(Number(discount), Number(categoryId));
      setDiscount("");
      setCategoryId("");
      setMessage("Deal created successfully.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to create the deal."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex w-full justify-center">
      <div className="mt-8 w-full max-w-md">
        <Typography variant="h4" align="center" sx={{ fontWeight: 500, mb: 3 }}>
          Create deal
        </Typography>
        {error && <Alert className="mb-4" severity="error">{error}</Alert>}
        {message && <Alert className="mb-4" severity="success">{message}</Alert>}
        {categories.length === 0 && !loadingCategories ? (
          <Alert severity="info">
            Add at least one DEALS category on the Home Page settings before creating a deal.
          </Alert>
        ) : (
          <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-6">
            <TextField
              label="Discount percentage"
              type="number"
              required
              slotProps={{ htmlInput: { min: 1, max: 100 } }}
              value={discount}
              onChange={(event) => setDiscount(event.target.value)}
            />
            <FormControl fullWidth required>
              <InputLabel id="deal-category-label">Category</InputLabel>
              <Select
                labelId="deal-category-label"
                label="Category"
                value={categoryId}
                disabled={loadingCategories}
                onChange={(event) => setCategoryId(event.target.value)}
              >
                {categories.map((category) => (
                  <MenuItem key={category.id} value={String(category.id)}>
                    {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button type="submit" variant="contained" fullWidth disabled={saving || loadingCategories}>
              {saving ? <CircularProgress size={22} color="inherit" /> : "Create deal"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};

export default CreateDealForm;
