import React from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import {
  getSellerTransactions,
  type SellerTransaction,
} from "../../../api/seller";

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

const TransactionTable = () => {
  const [transactions, setTransactions] = React.useState<SellerTransaction[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadTransactions = React.useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      setTransactions(await getSellerTransactions(signal));
    } catch (requestError) {
      if (signal?.aborted) return;
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load transactions."
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    void loadTransactions(controller.signal);
    return () => controller.abort();
  }, [loadTransactions]);

  if (loading) {
    return <div className="flex min-h-40 items-center justify-center" role="status"><CircularProgress /></div>;
  }

  return (
    <section className="space-y-4">
      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadTransactions()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {transactions.length === 0 ? (
        <div className="rounded-md border p-8 text-center text-gray-600">
          No completed transactions yet.
        </div>
      ) : (
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 700 }} aria-label="Seller transactions">
            <TableHead>
              <TableRow>
                <StyledTableCell>Date</StyledTableCell>
                <StyledTableCell align="right">Customer Details</StyledTableCell>
                <StyledTableCell align="right">Order</StyledTableCell>
                <StyledTableCell align="right">Amount</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions.map((transaction) => (
                <StyledTableRow key={transaction.id}>
                  <StyledTableCell component="th" scope="row">
                    {transaction.date
                      ? new Date(transaction.date).toLocaleString("en-IN")
                      : "—"}
                  </StyledTableCell>
                  <StyledTableCell align="right">{transaction.customerName || "Customer"}</StyledTableCell>
                  <StyledTableCell align="right">#{transaction.orderId ?? "—"}</StyledTableCell>
                  <StyledTableCell align="right">
                    ₹{Number(transaction.amount ?? 0).toLocaleString("en-IN")}
                  </StyledTableCell>
                </StyledTableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </section>
  );
};

export default TransactionTable;
