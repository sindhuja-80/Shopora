import { Alert, Button, CircularProgress, TextField } from "@mui/material";
import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { loginCustomer, requestCustomerLoginOtp } from "../../../api/auth";

const CustomerLogin = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get("next");
  const [email, setEmail] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [mobile, setMobile] = React.useState("");
  const [age, setAge] = React.useState("");
  const [newUser, setNewUser] = React.useState(false);
  const [otp, setOtp] = React.useState("");
  const [otpSent, setOtpSent] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSendOtp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      setNewUser(await requestCustomerLoginOtp(email));
      setOtpSent(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to send a verification code."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await loginCustomer(email, fullName, mobile, age ? Number(age) : null, otp);
      const returnPath =
        nextPath?.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : "/account/profile";
      navigate(returnPath, { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-md items-center px-5 py-12">
      <section className="w-full space-y-5 rounded-lg border bg-white p-7 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sign in to Shopora</h1>
          <p className="mt-2 text-sm text-gray-600">
            Use your email to receive a one-time verification code.
          </p>
        </div>
        {error && <Alert severity="error">{error}</Alert>}
        <form
          className="space-y-4"
          onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
        >
          {otpSent && newUser && (
            <TextField
              fullWidth
              required
              label="Name"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
          )}
          {otpSent && newUser && (
            <TextField
              fullWidth
              required
              label="Mobile number"
              type="tel"
              autoComplete="tel"
              inputMode="numeric"
              slotProps={{ htmlInput: { pattern: "[6-9][0-9]{9}" } }}
              value={mobile}
              onChange={(event) => setMobile(event.target.value)}
              helperText="Enter a valid 10-digit mobile number."
            />
          )}
          {otpSent && newUser && (
            <TextField
              fullWidth
              required
              label="Age"
              type="number"
              slotProps={{ htmlInput: { min: 1, max: 120 } }}
              value={age}
              onChange={(event) => setAge(event.target.value)}
            />
          )}
          <TextField
            fullWidth
            required
            type="email"
            label="Email"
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
          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={busy}
            sx={{ py: 1.25 }}
          >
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
                setMobile("");
                setAge("");
                setNewUser(false);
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

export default CustomerLogin;
