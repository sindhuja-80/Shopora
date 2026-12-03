import { Alert, Button, CircularProgress } from "@mui/material";
import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import http from "../../../api/http";

interface ApiResponse {
  message: string;
}

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const stripeSessionId = searchParams.get("session_id");
  const paymentId = searchParams.get("razorpay_payment_id");
  const paymentLinkId = searchParams.get("razorpay_payment_link_id");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (stripeSessionId) {
      const controller = new AbortController();
      http
        .get<ApiResponse>("/api/payment/stripe", {
          params: { sessionId: stripeSessionId },
          signal: controller.signal,
        })
        .then(({ data }) => {
          if (data.message !== "Payment successful.") {
            setError(data.message);
          }
        })
        .catch((requestError: unknown) => {
          if (controller.signal.aborted) return;
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to verify this Stripe payment."
          );
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
      return () => controller.abort();
    }

    if (!paymentId || !paymentLinkId) {
      setError("Payment could not be verified. Please check your orders.");
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    http
      .get<ApiResponse>(`/api/payment/${encodeURIComponent(paymentId)}`, {
        params: { paymentLinkId },
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (data.message !== "Payment successful.") {
          setError(data.message);
        }
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to verify this payment."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [paymentId, paymentLinkId, stripeSessionId]);

  return (
    <main className="mx-auto max-w-xl space-y-5 px-5 py-16 text-center">
      {loading ? (
        <div className="flex justify-center" role="status">
          <CircularProgress />
        </div>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <Alert severity="success">Your payment was verified successfully.</Alert>
      )}
      {!loading && (
        <Button variant="contained" onClick={() => navigate("/account/orders")}>
          View orders
        </Button>
      )}
    </main>
  );
};

export default PaymentSuccess;
