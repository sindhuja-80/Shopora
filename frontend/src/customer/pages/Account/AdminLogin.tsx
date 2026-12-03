import { Alert, Button, CircularProgress, TextField } from "@mui/material";
import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { loginAdmin, requestAdminLoginOtp } from "../../../api/auth";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get("next");
  const [email, setEmail] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const [otpSent, setOtpSent] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (!otpSent) {
        await requestAdminLoginOtp(email);
        setOtpSent(true);
      } else {
        await loginAdmin(email, otp);
        const returnPath =
          nextPath &&
          (nextPath === "/admin" || nextPath.startsWith("/admin/")) &&
          nextPath !== "/admin/login"
            ? nextPath
            : "/admin";
        navigate(returnPath, { replace: true });
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to complete admin sign in."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-md items-center px-5 py-12">
      <section className="w-full space-y-5 rounded-lg border bg-white p-7 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin sign in</h1>
          <p className="mt-2 text-sm text-gray-600">
            Sign in with an administrator account using an email verification code.
          </p>
        </div>
        {error && <Alert severity="error">{error}</Alert>}
        <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
          <TextField
            fullWidth
            required
            type="email"
            label="Admin email"
            autoComplete="email"
            value={email}
            disabled={otpSent}
            onChange={(event) => setEmail(event.target.value)}
          />
          {otpSent && (
            <TextField
              fullWidth
              required
              label="Verification code"
              autoComplete="one-time-code"
              inputMode="numeric"
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
            />
          )}
          <Button type="submit" variant="contained" fullWidth disabled={busy}>
            {busy ? (
              <CircularProgress size={22} color="inherit" />
            ) : otpSent ? (
              "Verify and continue"
            ) : (
              "Send verification code"
            )}
          </Button>
          {otpSent && (
            <Button
              type="button"
              fullWidth
              disabled={busy}
              onClick={() => {
                setOtpSent(false);
                setOtp("");
                setError(null);
              }}
            >
              Change email
            </Button>
          )}
        </form>
      </section>
    </main>
  );
};

export default AdminLogin;
