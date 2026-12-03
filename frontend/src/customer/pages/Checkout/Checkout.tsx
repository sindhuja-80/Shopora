import {
  Alert,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getAuthRole } from "../../../api/authStorage";
import { getCart, type Cart } from "../../../api/cart";
import { getCustomerProfile } from "../../../api/users";
import type { OrderAddress } from "../../../api/orders";
import http from "../../../api/http";
import PricingCard from "../Cart/PricingCard";

interface AddressFormValues {
  name: string;
  mobile: string;
  locality: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

interface PaymentLinkResponse {
  payment_link_url?: string | null;
  message?: string;
}

type PaymentMethod = "STRIPE" | "RAZORPAY" | "CASH_ON_DELIVERY";

const initialAddress: AddressFormValues = {
  name: "",
  mobile: "",
  locality: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

const Checkout = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isCustomer = getAuthRole() === "ROLE_CUSTOMER";
  const [cart, setCart] = React.useState<Cart | null>(null);
  const [address, setAddress] = React.useState(initialAddress);
  const [savedAddresses, setSavedAddresses] = React.useState<OrderAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = React.useState("");
  const [loading, setLoading] = React.useState(isCustomer);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] =
    React.useState<PaymentMethod>("STRIPE");

  React.useEffect(() => {
    if (!isCustomer) return;
    const controller = new AbortController();
    getCart(controller.signal)
      .then(setCart)
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load your bag."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    getCustomerProfile(controller.signal)
      .then((profile) => {
        if (controller.signal.aborted) return;
        const addresses = profile.addresses ?? [];
        setSavedAddresses(addresses);
        if (addresses.length > 0) {
          setSelectedAddress("0");
          setAddress(addresses[0]);
        } else {
          setAddress((current) => ({
            ...current,
            name: profile.fullName ?? "",
            mobile: profile.mobile ?? "",
          }));
        }
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? `Saved addresses could not be loaded. Enter your delivery address manually. ${requestError.message}`
            : "Saved addresses could not be loaded. Enter your delivery address manually."
        );
      });
    return () => controller.abort();
  }, [isCustomer]);

  const updateAddress = (field: keyof AddressFormValues, value: string) => {
    setSelectedAddress("");
    setAddress((current) => ({ ...current, [field]: value }));
  };

  const selectAddress = (value: string) => {
    setSelectedAddress(value);
    if (value === "") {
      setAddress((current) => ({
        ...initialAddress,
        name: current.name,
        mobile: current.mobile,
      }));
      return;
    }
    const savedAddress = savedAddresses[Number(value)];
    if (savedAddress) setAddress(savedAddress);
  };

  const handleCheckout = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await http.post<PaymentLinkResponse>("/api/orders", {
        shippingAddress: {
          name: address.name,
          mobile: address.mobile,
          locality: address.locality,
          address: address.address,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
        },
        paymentMethod,
      });
      if (paymentMethod === "CASH_ON_DELIVERY") {
        navigate("/account/orders", {
          state: { notice: data.message || "Order placed. Payment is due on delivery." },
        });
        return;
      }
      if (!data.payment_link_url) {
        throw new Error("The server did not return a payment link.");
      }
      window.location.assign(data.payment_link_url);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to start checkout."
      );
    } finally {
      setSubmitting(false);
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
              onClick={() => navigate("/account/login?next=%2Fcheckout")}
            >
              Sign in
            </Button>
          }
        >
          Sign in with a customer account before checkout.
        </Alert>
      </main>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status">
        <CircularProgress />
      </div>
    );
  }

  if (!cart || cart.cartItems.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        <Alert severity="info">Your bag is empty.</Alert>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-10 sm:px-10 lg:px-24">
      {error && (
        <Alert className="mb-5" severity="error">
          {error}
        </Alert>
      )}
      {searchParams.get("payment") === "cancelled" && (
        <Alert className="mb-5" severity="info">
          Payment was cancelled. Your order has not been paid; you can try again.
        </Alert>
      )}
      <form
        onSubmit={(event) => void handleCheckout(event)}
        className="grid grid-cols-1 gap-8 lg:grid-cols-3"
      >
        <section className="space-y-4 lg:col-span-2">
          <h1 className="text-xl font-semibold">Delivery address</h1>
          <Button
            type="button"
            size="small"
            onClick={() => navigate("/account/addresses?next=%2Fcheckout")}
          >
            Add or edit saved addresses
          </Button>
          {savedAddresses.length > 0 && (
            <FormControl fullWidth>
              <InputLabel id="saved-address-label">Saved address</InputLabel>
              <Select
                labelId="saved-address-label"
                value={selectedAddress}
                label="Saved address"
                onChange={(event) => selectAddress(event.target.value)}
              >
                {savedAddresses.map((savedAddress, index) => (
                  <MenuItem key={`${savedAddress.pincode}-${index}`} value={String(index)}>
                    {savedAddress.name} — {savedAddress.address}, {savedAddress.city},{" "}
                    {savedAddress.pincode}
                  </MenuItem>
                ))}
                <MenuItem value="">Enter a new address</MenuItem>
              </Select>
            </FormControl>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              required
              label="Full name"
              value={address.name}
              onChange={(event) => updateAddress("name", event.target.value)}
            />
            <TextField
              required
              label="Mobile number"
              type="tel"
              slotProps={{ htmlInput: { pattern: "[6-9][0-9]{9}" } }}
              value={address.mobile}
              onChange={(event) => updateAddress("mobile", event.target.value)}
            />
            <TextField
              required
              label="Address"
              className="sm:col-span-2"
              value={address.address}
              onChange={(event) => updateAddress("address", event.target.value)}
            />
            <TextField
              required
              label="Locality"
              value={address.locality}
              onChange={(event) => updateAddress("locality", event.target.value)}
            />
            <TextField
              required
              label="City"
              value={address.city}
              onChange={(event) => updateAddress("city", event.target.value)}
            />
            <TextField
              required
              label="State"
              value={address.state}
              onChange={(event) => updateAddress("state", event.target.value)}
            />
            <TextField
              required
              label="PIN code"
              slotProps={{ htmlInput: { pattern: "[1-9][0-9]{5}" } }}
              value={address.pincode}
              onChange={(event) => updateAddress("pincode", event.target.value)}
            />
          </div>
        </section>

        <aside className="space-y-3">
          <div className="rounded-md border p-4">
            <h2 className="mb-3 text-center font-semibold">Payment</h2>
            <div className="mb-4 space-y-3">
              <label className="flex cursor-pointer items-center gap-3 rounded border p-3">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="STRIPE"
                  checked={paymentMethod === "STRIPE"}
                  onChange={() => setPaymentMethod("STRIPE")}
                />
                <span>Credit or debit card (Stripe)</span>
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded border p-3">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="RAZORPAY"
                  checked={paymentMethod === "RAZORPAY"}
                  onChange={() => setPaymentMethod("RAZORPAY")}
                />
                <span>Pay online with Razorpay</span>
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded border p-3">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="CASH_ON_DELIVERY"
                  checked={paymentMethod === "CASH_ON_DELIVERY"}
                  onChange={() => setPaymentMethod("CASH_ON_DELIVERY")}
                />
                <span>Cash on delivery</span>
              </label>
            </div>
            <PricingCard cart={cart} />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={submitting}
              sx={{ py: "11px" }}
            >
              {submitting
                ? "Placing order..."
                : paymentMethod === "CASH_ON_DELIVERY"
                  ? "Place order"
                  : paymentMethod === "STRIPE"
                    ? "Pay securely with Stripe"
                    : "Pay with Razorpay"}
            </Button>
          </div>
        </aside>
      </form>
    </main>
  );
};

export default Checkout;
