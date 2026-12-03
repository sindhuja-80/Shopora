import { Alert, Button, CircularProgress } from "@mui/material";
import React from "react";
import { useLocation } from "react-router-dom";
import { getOrders, type Order } from "../../../api/orders";
import OrderItem from "./OrderItem";

const Orders = () => {
  const location = useLocation();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadOrders = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setOrders(await getOrders());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load your orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  return (
    <section className="min-h-[50vh] space-y-4 text-sm">
      <header>
        <h1 className="font-semibold">All orders</h1>
      </header>
      {typeof location.state?.notice === "string" && (
        <Alert severity="success">{location.state.notice}</Alert>
      )}
      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadOrders()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {loading ? (
        <div className="flex justify-center py-12" role="status">
          <CircularProgress />
        </div>
      ) : orders.length === 0 ? (
        <p className="rounded border p-8 text-center text-gray-600">
          You have not placed any orders yet.
        </p>
      ) : (
        orders.map((order) => <OrderItem key={order.id} order={order} />)
      )}
    </section>
  );
};

export default Orders;
