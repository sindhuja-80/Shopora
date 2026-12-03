import React from "react";
import {
  Alert,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import {
  getSellerOrders,
  updateSellerOrderStatus,
  type SellerOrderStatus,
} from "../../../api/seller";
import type { Order } from "../../../api/orders";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.common.black,
    color: theme.palette.common.white,
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.action.hover,
  },
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

const nextOrderStatus = (
  status: string
): SellerOrderStatus | null => {
  switch (status) {
    case "PENDING":
    case "PLACED":
      return "CONFIRMED";
    case "CONFIRMED":
      return "SHIPPED";
    case "SHIPPED":
      return "DELIVERED";
    default:
      return null;
  }
};

const OrdersTable = () => {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [busyOrder, setBusyOrder] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const loadOrders = React.useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      setOrders(await getSellerOrders(signal));
    } catch (requestError) {
      if (signal?.aborted) return;
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load your orders."
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    void loadOrders(controller.signal);
    return () => controller.abort();
  }, [loadOrders]);

  const updateStatus = async (order: Order, status: SellerOrderStatus) => {
    setBusyOrder(order.id);
    setError(null);
    try {
      const updated = await updateSellerOrderStatus(order.id, status);
      setOrders((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update this order."
      );
    } finally {
      setBusyOrder(null);
    }
  };

  if (loading) {
    return <div className="flex min-h-48 items-center justify-center" role="status"><CircularProgress /></div>;
  }

  return (
    <section className="space-y-4">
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
      {orders.length === 0 ? (
        <div className="rounded-md border p-8 text-center text-gray-600">
          You do not have any orders yet.
        </div>
      ) : (
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 700 }} aria-label="Seller orders">
            <TableHead>
              <TableRow>
                <StyledTableCell>Order Id</StyledTableCell>
                <StyledTableCell align="right">Product</StyledTableCell>
                <StyledTableCell align="right">Shipping Address</StyledTableCell>
                <StyledTableCell align="right">Order Status</StyledTableCell>
                <StyledTableCell align="right">Update</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => {
                const nextStatus = nextOrderStatus(order.orderStatus);
                const address = order.shippingAddress;
                return (
                  <StyledTableRow key={order.id}>
                    <StyledTableCell component="th" scope="row">
                      <div>#{order.id}</div>
                      <div className="text-sm text-gray-500">
                        {order.orderDate
                          ? new Date(order.orderDate).toLocaleDateString("en-IN")
                          : "—"}
                      </div>
                    </StyledTableCell>
                    <StyledTableCell align="right">
                      {order.orderItems.map((item, index) => (
                        <div key={item.id}>
                          {index > 0 && <br />}
                          {item.product.title} × {item.quantity}
                        </div>
                      ))}
                    </StyledTableCell>
                    <StyledTableCell align="right">
                      {address
                        ? `${address.name}, ${address.address}, ${address.locality}, ${address.city}, ${address.state} ${address.pincode}`
                        : "No address"}
                    </StyledTableCell>
                    <StyledTableCell align="right">{order.orderStatus || "—"}</StyledTableCell>
                    <StyledTableCell align="right">
                      {nextStatus ? (
                        <Select
                          size="small"
                          value=""
                          displayEmpty
                          disabled={busyOrder === order.id}
                          inputProps={{ "aria-label": `Update order ${order.id} status` }}
                          onChange={() => void updateStatus(order, nextStatus)}
                        >
                          <MenuItem value="" disabled>
                            {busyOrder === order.id ? "Updating..." : "Update"}
                          </MenuItem>
                          <MenuItem value={nextStatus}>
                            Mark {nextStatus.toLowerCase()}
                          </MenuItem>
                        </Select>
                      ) : (
                        "—"
                      )}
                    </StyledTableCell>
                  </StyledTableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </section>
  );
};

export default OrdersTable;
