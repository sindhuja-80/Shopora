import React from "react";
import { Alert, Button, Card, CircularProgress, Divider } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { getSellerReport, type SellerReport } from "../../../api/seller";
import TransactionTable from "./Transaction";

const formatCurrency = (amount: number | null | undefined) =>
  `₹${Number(amount ?? 0).toLocaleString("en-IN")}`;

const Payment = () => {
  const navigate = useNavigate();
  const [report, setReport] = React.useState<SellerReport | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadReport = React.useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      setReport(await getSellerReport(signal));
    } catch (requestError) {
      if (signal?.aborted) return;
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load payment information."
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    void loadReport(controller.signal);
    return () => controller.abort();
  }, [loadReport]);

  if (loading) {
    return <div className="flex min-h-48 items-center justify-center" role="status"><CircularProgress /></div>;
  }

  return (
    <div className="space-y-5">
      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadReport()}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {report && (
        <Card className="rounded-md space-y-4 p-5">
          <h1 className="text-gray-600 font-medium">Total Earning</h1>
          <h1 className="font-bold text-xl pb-1">
            {formatCurrency(report.totalEarnings)}
          </h1>
          <Divider />
          <p className="text-gray-600 font-medium pt-1">
            Completed transactions:{" "}
            <strong>{report.totalTranscations ?? 0}</strong>
          </p>
        </Card>
      )}
      <div className="mt-20 space-y-3">
        <Button
          variant="contained"
          onClick={() => navigate("/seller/transaction")}
        >
          Transaction
        </Button>
        <TransactionTable />
      </div>
    </div>
  );
};

export default Payment;
