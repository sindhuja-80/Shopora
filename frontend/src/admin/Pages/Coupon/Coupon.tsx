import React from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import Paper from "@mui/material/Paper";
import Delete from "@mui/icons-material/Delete";
import { useNavigate } from "react-router-dom";
import { deleteCoupon, getCoupons, type Coupon as CouponModel } from "../../../api/admin";

const Coupon = () => {
  const navigate = useNavigate();
  const [coupons, setCoupons] = React.useState<CouponModel[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [busyCoupon, setBusyCoupon] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const loadCoupons = React.useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      setCoupons(await getCoupons(signal));
    } catch (requestError) {
      if (signal?.aborted) return;
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load coupons."
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    void loadCoupons(controller.signal);
    return () => controller.abort();
  }, [loadCoupons]);

  const removeCoupon = async (couponId: number) => {
    setBusyCoupon(couponId);
    setError(null);
    try {
      await deleteCoupon(couponId);
      setCoupons((current) => current.filter((coupon) => coupon.id !== couponId));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to delete this coupon."
      );
    } finally {
      setBusyCoupon(null);
    }
  };

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Coupons</h1>
        <Button
          variant="contained"
          onClick={() => navigate("/admin/add-coupon")}
        >
          Create coupon
        </Button>
      </header>
      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadCoupons()}>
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
      ) : coupons.length === 0 ? (
        <div className="rounded-md border p-8 text-center text-gray-600">
          No coupons have been created.
        </div>
      ) : (
        <TableContainer component={Paper}>
          <Table aria-label="Coupons">
            <TableHead>
              <TableRow>
                <TableCell>Code</TableCell>
                <TableCell>Valid from</TableCell>
                <TableCell>Valid until</TableCell>
                <TableCell align="right">Minimum order</TableCell>
                <TableCell align="right">Discount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {coupons.map((coupon) => (
                <TableRow key={coupon.id}>
                  <TableCell>{coupon.code}</TableCell>
                  <TableCell>{coupon.validityStartDate}</TableCell>
                  <TableCell>{coupon.validityExpireDate}</TableCell>
                  <TableCell align="right">
                    ₹{coupon.minimumOrderValue.toLocaleString("en-IN")}
                  </TableCell>
                  <TableCell align="right">
                    {coupon.discountPercentage}%
                  </TableCell>
                  <TableCell>{coupon.active ? "Active" : "Inactive"}</TableCell>
                  <TableCell align="right">
                    <Button
                      color="error"
                      aria-label={`Delete coupon ${coupon.code}`}
                      disabled={busyCoupon === coupon.id}
                      onClick={() => void removeCoupon(coupon.id)}
                    >
                      {busyCoupon === coupon.id ? (
                        <CircularProgress size={18} />
                      ) : (
                        <Delete />
                      )}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </section>
  );
};

export default Coupon;
