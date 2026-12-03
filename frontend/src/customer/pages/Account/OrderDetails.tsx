import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { cancelOrder, getOrder, type Order } from "../../../api/orders";
import OrderStepper from "./OrderStepper";

const OrderDetails = () => {
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = React.useState<Order | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [cancelling, setCancelling] = React.useState(false);
  const [confirmCancel, setConfirmCancel] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const loadOrder = React.useCallback(async () => {
    if (!orderId) {
      setError("Order was not found.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setOrder(await getOrder(orderId));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load this order."
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  React.useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  const handleCancel = async () => {
    if (!order) return;
    setCancelling(true);
    setError(null);
    try {
      setOrder(await cancelOrder(order.id));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to cancel this order."
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 justify-center py-12" role="status">
        <CircularProgress />
      </div>
    );
  }
  if (error && !order) {
    const notFound = error.toLowerCase().includes("not found");
    return (
      <section className="space-y-4">
        <Alert severity={notFound ? "info" : "error"}>
          {notFound
            ? `Order #${orderId} was not found in your account.`
            : error}
        </Alert>
        <Button variant="outlined" onClick={() => navigate("/account/orders")}>
          Back to my orders
        </Button>
      </section>
    );
  }
  if (!order) {
    return (
      <section className="space-y-4">
        <Alert severity="info">Order was not found.</Alert>
        <Button variant="outlined" onClick={() => navigate("/account/orders")}>
          Back to my orders
        </Button>
      </section>
    );
  }

  const saved = Math.max(
    0,
    order.discount ?? order.totalMrpPrice - order.totalSellingPrice
  );
  const canCancel =
    ["PENDING", "PLACED", "CONFIRMED"].includes(order.orderStatus) &&
    (order.paymentMethod === "CASH_ON_DELIVERY" ||
      order.paymentStatus === "FAILED" ||
      (order.paymentMethod === "STRIPE" && order.paymentStatus === "COMPLETED"));

  return (
    <section className="space-y-5 text-sm">
      {error && <Alert severity="error">{error}</Alert>}
      {!canCancel &&
        !["DELIVERED", "CANCELLED"].includes(order.orderStatus) &&
        order.paymentStatus === "COMPLETED" &&
        order.paymentMethod !== "STRIPE" && (
          <Alert severity="info">
            Online cancellation and refunds are unavailable for this payment method. Contact Shopora support.
          </Alert>
        )}
      <Dialog open={confirmCancel} onClose={() => setConfirmCancel(false)}>
        <DialogTitle>Cancel this order?</DialogTitle>
        <DialogContent>
          {order.paymentMethod === "STRIPE" && order.paymentStatus === "COMPLETED"
            ? "The order will be cancelled and a full refund will be requested through Stripe."
            : "This order will be marked as cancelled."}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmCancel(false)} disabled={cancelling}>
            Keep order
          </Button>
          <Button
            color="error"
            disabled={cancelling}
            onClick={() => {
              setConfirmCancel(false);
              void handleCancel();
            }}
          >
            Confirm cancellation
          </Button>
        </DialogActions>
      </Dialog>
      <header>
        <h1 className="text-xl font-semibold">Order #{order.id}</h1>
        <p className="mt-1 text-gray-600">
          {order.orderDate
            ? `Placed ${new Date(order.orderDate).toLocaleDateString("en-IN")}`
            : "Order date unavailable"}
        </p>
      </header>

      <div className="divide-y rounded-md border">
        {order.orderItems.map((item) => (
          <article key={item.id} className="flex gap-4 p-4">
            {item.product.images[0] ? (
              <img
                src={item.product.images[0]}
                alt={item.product.title}
                className="h-24 w-24 shrink-0 object-contain"
              />
            ) : (
              <div className="flex h-24 w-24 shrink-0 items-center justify-center bg-gray-100 text-gray-500">
                No image
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold">{item.product.title}</h2>
              <p className="mt-1 line-clamp-2 text-gray-600">
                {item.product.description}
              </p>
              {item.size && <p className="mt-1">Size: {item.size}</p>}
              <p className="mt-1">Quantity: {item.quantity}</p>
              <p className="mt-1 font-medium">
                ₹{Number(item.sellingPrice ?? 0).toLocaleString("en-IN")}
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="rounded-md border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Track your order</h2>
            <p className="mt-1 text-gray-600">
              Current status: {order.orderStatus.replace(/_/g, " ")}
            </p>
          </div>
          {canCancel && (
            <Button
              variant="outlined"
              color="error"
              disabled={cancelling}
              onClick={() => setConfirmCancel(true)}
            >
              {cancelling ? "Cancelling..." : "Cancel order"}
            </Button>
          )}
        </div>
        <OrderStepper
          orderStatus={order.orderStatus}
          orderDate={order.orderDate}
          deliverDate={order.deliverDate}
        />
      </div>

      {order.shippingAddress && (
        <div className="rounded-md border p-5">
          <h2 className="mb-4 text-lg font-semibold">Delivery address</h2>
          <p className="font-medium">
            {order.shippingAddress.name} · {order.shippingAddress.mobile}
          </p>
          <p className="mt-2 text-gray-600">
            {order.shippingAddress.address}, {order.shippingAddress.locality},{" "}
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.pincode}
          </p>
        </div>
      )}

      <div className="rounded-md border p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Order total</h2>
            <p className="mt-2 text-gray-500">
              Payment status: {order.paymentStatus.replace(/_/g, " ")}
            </p>
            <p className="mt-2 text-gray-500">
              Payment method: {order.paymentMethod?.replace(/_/g, " ") || "—"}
            </p>
            <p className="mt-2 text-gray-500">
              You saved ₹{saved.toLocaleString("en-IN")}
            </p>
          </div>
          <p className="font-medium">
            ₹{order.totalSellingPrice.toLocaleString("en-IN")}
          </p>
        </div>
      </div>
    </section>
  );
};

export default OrderDetails;
