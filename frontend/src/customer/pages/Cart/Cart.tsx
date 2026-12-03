import { Alert, Button, CircularProgress, TextField } from "@mui/material";
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  getCart,
  removeCartItem,
  updateCartItem,
  applyCartCoupon,
  type Cart as CartModel,
} from "../../../api/cart";
import { useCustomerAuth } from "../../../api/useCustomerAuth";
import CartItem from "./CartItem";
import PricingCard from "./PricingCard";
import { getAvailableCoupons, type AvailableCoupon } from "../../../api/admin";
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';

const Cart = () => {
  const navigate = useNavigate();
  const isCustomer = useCustomerAuth();
  const [cart, setCart] = React.useState<CartModel | null>(null);
  const [loading, setLoading] = React.useState(isCustomer);
  const [busyItem, setBusyItem] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [couponCode, setCouponCode] = React.useState("");
  const [couponBusy, setCouponBusy] = React.useState(false);
  const [couponNotice, setCouponNotice] = React.useState<string | null>(null);
  const [availableCoupons, setAvailableCoupons] = React.useState<AvailableCoupon[]>([]);

  const loadCart = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCart(await getCart());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load your bag."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (isCustomer) void loadCart();
  }, [isCustomer, loadCart]);

  React.useEffect(() => {
    if (!isCustomer) return;
    const controller = new AbortController();
    getAvailableCoupons(controller.signal)
      .then(setAvailableCoupons)
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? `Available coupons could not be loaded. ${requestError.message}`
            : "Available coupons could not be loaded."
        );
      });
    return () => controller.abort();
  }, [isCustomer]);

  const handleCoupon = async (apply: boolean, code: string) => {
    setCouponBusy(true);
    setCouponNotice(null);
    setError(null);
    try {
      const updatedCart = await applyCartCoupon(code, apply);
      setCart(updatedCart);
      setCouponCode(apply ? code : "");
      setCouponNotice(
        apply ? `Coupon ${updatedCart.couponCode} applied.` : "Coupon removed."
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update the coupon."
      );
    } finally {
      setCouponBusy(false);
    }
  };

  const changeQuantity = async (itemId: number, quantity: number) => {
    setBusyItem(itemId);
    setError(null);
    try {
      await updateCartItem(itemId, quantity);
      await loadCart();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update the item quantity."
      );
    } finally {
      setBusyItem(null);
    }
  };

  const removeItem = async (itemId: number) => {
    setBusyItem(itemId);
    setError(null);
    try {
      await removeCartItem(itemId);
      await loadCart();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to remove this item."
      );
    } finally {
      setBusyItem(null);
    }
  };

  if (!isCustomer) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        <Alert
          severity="info"
          action={
            <Button
              color="inherit"
              onClick={() => navigate("/account/login?next=%2Fcart")}
            >
              Sign in
            </Button>
          }
        >
          Sign in with a customer account to view your bag.
        </Alert>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-10 sm:px-10 lg:px-20">
      {error && (
        <Alert
          className="mb-5"
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadCart()}>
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
      ) : !cart || cart.cartItems.length === 0 ? (
        <div className="rounded-md border p-10 text-center">
          <h1 className="text-xl font-semibold">Your bag is empty</h1>
          <Button className="mt-4" variant="contained" onClick={() => navigate("/")}>
            Continue shopping
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <section className="space-y-3 lg:col-span-2">
            <h1 className="text-xl font-semibold">Your bag ({cart.totalItem})</h1>
            {cart.cartItems.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                busy={busyItem === item.id}
                onQuantityChange={(id, quantity) =>
                  void changeQuantity(id, quantity)
                }
                onRemove={(id) => void removeItem(id)}
              />
            ))}
          </section>
          <aside className="space-y-3">
            <div className="rounded-md border p-4">
              <section className="space-y-3 border-b pb-4">
                <h2 className="font-semibold">Have a coupon?</h2>
                {cart.couponCode ? (
                  <div className="flex items-center justify-between gap-2 rounded bg-teal-50 p-3">
                    <span className="font-medium">{cart.couponCode} applied</span>
                    <Button
                      size="small"
                      color="error"
                      disabled={couponBusy}
                      onClick={() => void handleCoupon(false, cart.couponCode || "")}
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <TextField
                      fullWidth
                      size="small"
                      label="Coupon code"
                      value={couponCode}
                      onChange={(event) => setCouponCode(event.target.value.toUpperCase())}
                    />
                    <Button
                      variant="outlined"
                      disabled={couponBusy || !couponCode.trim()}
                      onClick={() => void handleCoupon(true, couponCode.trim())}
                    >
                      Apply
                    </Button>
                  </div>
                )}
                {couponNotice && <p className="text-sm text-teal-700" role="status">{couponNotice}</p>}
                {availableCoupons.length > 0 && !cart.couponCode && (
                  <div className="space-y-1">
                    <p className="text-xs text-gray-500">Available offers</p>
                    {availableCoupons.map((coupon) => (
                    <MenuList>
                        <MenuItem
                        key={coupon.id}
                        dense
                        disabled={couponBusy}
                        onClick={() => {
                          setCouponCode(coupon.code);
                          void handleCoupon(true, coupon.code);
                        }}
                      >
                        <span className="font-semibold">{coupon.code}</span>
                        <span className="ml-2 text-xs text-gray-600">
                          {coupon.discountPercentage}% off · Min ₹{coupon.minimumOrderValue}
                        </span>
                      </MenuItem>
                    </MenuList>
                    ))}
                  </div>
                )}
              </section>
              <PricingCard cart={cart} />
              <Button
                variant="contained"
                fullWidth
                sx={{ py: "11px" }}
                onClick={() => navigate("/checkout")}
              >
                Continue to checkout
              </Button>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
};

export default Cart;
