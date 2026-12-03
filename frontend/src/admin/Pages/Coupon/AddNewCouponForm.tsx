import React from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  TextField,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import { useNavigate } from "react-router-dom";
import { createCoupon } from "../../../api/admin";

const AddNewCouponForm = () => {
  const navigate = useNavigate();
  const [code, setCode] = React.useState("");
  const [discountPercentage, setDiscountPercentage] = React.useState("");
  const [validityStartDate, setValidityStartDate] = React.useState("");
  const [validityExpireDate, setValidityExpireDate] = React.useState("");
  const [minimumOrderValue, setMinimumOrderValue] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (validityExpireDate < validityStartDate) {
      setError("The end date must be on or after the start date.");
      return;
    }

    setBusy(true);
    try {
      await createCoupon({
        code: code.trim().toUpperCase(),
        discountPercentage: Number(discountPercentage),
        validityStartDate,
        validityExpireDate,
        minimumOrderValue: Number(minimumOrderValue),
        active: true,
      });
      navigate("/admin/coupons", { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to create this coupon."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-2xl py-8">
      <h1 className="mb-6 text-2xl font-bold">Create coupon</h1>
      {error && <Alert className="mb-5" severity="error">{error}</Alert>}
      <Box component="form" onSubmit={(event) => void handleSubmit(event)}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              required
              name="code"
              label="Coupon code"
              autoCapitalize="characters"
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              required
              type="number"
              label="Discount percentage"
              slotProps={{ htmlInput: { min: 1, max: 100 } }}
              value={discountPercentage}
              onChange={(event) => setDiscountPercentage(event.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              required
              type="date"
              label="Valid from"
              slotProps={{ inputLabel: { shrink: true } }}
              value={validityStartDate}
              onChange={(event) => setValidityStartDate(event.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              required
              type="date"
              label="Valid until"
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { min: validityStartDate || undefined },
              }}
              value={validityExpireDate}
              onChange={(event) => setValidityExpireDate(event.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              required
              type="number"
              label="Minimum order value"
              slotProps={{ htmlInput: { min: 0 } }}
              value={minimumOrderValue}
              onChange={(event) => setMinimumOrderValue(event.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={busy}
              sx={{ height: 46 }}
            >
              {busy ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                "Create coupon"
              )}
            </Button>
          </Grid>
        </Grid>
      </Box>
    </section>
  );
};

export default AddNewCouponForm;
