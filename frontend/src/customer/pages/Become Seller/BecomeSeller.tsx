import { Alert, Button, CircularProgress, TextField } from "@mui/material";
import React from "react";
import { useNavigate } from "react-router-dom";
import http from "../../../api/http";
import { loginSeller, requestSellerLoginOtp } from "../../../api/auth";

type SellerForm = {
  sellerName: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  businessName: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  GSTIN: string;
};

const initialSellerForm: SellerForm = {
  sellerName: "",
  email: "",
  mobile: "",
  password: "",
  confirmPassword: "",
  businessName: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  accountHolderName: "",
  bankName: "",
  accountNumber: "",
  ifscCode: "",
  GSTIN: "",
};

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "The request could not be completed.";

const BecomeSeller = () => {
  const navigate = useNavigate();
  const [registering, setRegistering] = React.useState(false);
  const [registeringBusy, setRegisteringBusy] = React.useState(false);
  const [registrationError, setRegistrationError] = React.useState<string | null>(null);
  const [registrationSuccess, setRegistrationSuccess] = React.useState<string | null>(null);
  const [form, setForm] = React.useState(initialSellerForm);
  const [loginEmail, setLoginEmail] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const [otpSent, setOtpSent] = React.useState(false);
  const [loginBusy, setLoginBusy] = React.useState(false);
  const [loginError, setLoginError] = React.useState<string | null>(null);

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      setRegistrationError("Passwords do not match.");
      return;
    }

    setRegisteringBusy(true);
    setRegistrationError(null);
    try {
      await http.post("/sellers", {
        sellerName: form.sellerName.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        password: form.password,
        businessDetails: {
          businessName: form.businessName.trim(),
          businessEmail: form.email.trim(),
          businessMobile: form.mobile.trim(),
          businessAddress: form.address.trim(),
        },
        bankDetails: {
          accountHolderName: form.accountHolderName.trim(),
          bankName: form.bankName.trim(),
          accountNumber: form.accountNumber.trim(),
          ifscCode: form.ifscCode.trim().toUpperCase(),
        },
        pickUpAddress: {
          name: form.sellerName.trim(),
          locality: form.address.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
          mobile: form.mobile.trim(),
        },
        GSTIN: form.GSTIN.trim() || null,
      });
      setLoginEmail(form.email.trim());
      setOtp("");
      setOtpSent(false);
      setRegistering(false);
      setRegistrationSuccess(
        "Your seller account has been created. Sign in with an email verification code."
      );
    } catch (error: unknown) {
      setRegistrationError(getErrorMessage(error));
    } finally {
      setRegisteringBusy(false);
    }
  };

  const sendOtp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginBusy(true);
    setLoginError(null);
    try {
      await requestSellerLoginOtp(loginEmail);
      setOtpSent(true);
      setOtp("");
    } catch (error: unknown) {
      setLoginError(getErrorMessage(error));
    } finally {
      setLoginBusy(false);
    }
  };

  const verifyOtp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginBusy(true);
    setLoginError(null);
    try {
      await loginSeller(loginEmail, otp);
      navigate("/seller/products", { replace: true });
    } catch (error: unknown) {
      setLoginError(getErrorMessage(error));
    } finally {
      setLoginBusy(false);
    }
  };

  const updateForm = (field: keyof SellerForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  return (
    <main className="mx-auto grid min-h-[70vh] max-w-6xl grid-cols-1 gap-10 px-5 py-10 lg:grid-cols-2 lg:px-10">
      <section className="mx-auto w-full max-w-xl space-y-5">
        {registrationSuccess && (
          <Alert severity="success">{registrationSuccess}</Alert>
        )}
        {registering ? (
          <>
            <header>
              <h1 className="text-2xl font-bold">Create your seller account</h1>
              <p className="mt-2 text-sm text-gray-600">
                Enter your contact, store, pickup, and payout details.
              </p>
            </header>
            {registrationError && (
              <Alert severity="error">{registrationError}</Alert>
            )}
            <form
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              onSubmit={(event) => void handleRegister(event)}
            >
              <TextField
                required
                label="Your name"
                autoComplete="name"
                value={form.sellerName}
                onChange={(event) => updateForm("sellerName", event.target.value)}
              />
              <TextField
                required
                type="email"
                label="Email"
                autoComplete="email"
                value={form.email}
                onChange={(event) => updateForm("email", event.target.value)}
              />
              <TextField
                required
                type="tel"
                label="Mobile number"
                autoComplete="tel"
                slotProps={{ htmlInput: { pattern: "[6-9][0-9]{9}" } }}
                value={form.mobile}
                onChange={(event) => updateForm("mobile", event.target.value)}
              />
              <TextField
                required
                label="Business name"
                value={form.businessName}
                onChange={(event) => updateForm("businessName", event.target.value)}
              />
              <TextField
                required
                type="password"
                label="Password"
                autoComplete="new-password"
                slotProps={{ htmlInput: { minLength: 8 } }}
                value={form.password}
                onChange={(event) => updateForm("password", event.target.value)}
              />
              <TextField
                required
                type="password"
                label="Confirm password"
                autoComplete="new-password"
                slotProps={{ htmlInput: { minLength: 8 } }}
                value={form.confirmPassword}
                onChange={(event) => updateForm("confirmPassword", event.target.value)}
              />
              <TextField
                required
                label="Business / pickup address"
                className="sm:col-span-2"
                value={form.address}
                onChange={(event) => updateForm("address", event.target.value)}
              />
              <TextField
                required
                label="City"
                value={form.city}
                onChange={(event) => updateForm("city", event.target.value)}
              />
              <TextField
                required
                label="State"
                value={form.state}
                onChange={(event) => updateForm("state", event.target.value)}
              />
              <TextField
                required
                label="PIN code"
                slotProps={{ htmlInput: { pattern: "[1-9][0-9]{5}" } }}
                value={form.pincode}
                onChange={(event) => updateForm("pincode", event.target.value)}
              />
              <TextField
                label="GSTIN (optional)"
                value={form.GSTIN}
                onChange={(event) => updateForm("GSTIN", event.target.value)}
              />
              <TextField
                required
                label="Bank account holder"
                value={form.accountHolderName}
                onChange={(event) =>
                  updateForm("accountHolderName", event.target.value)
                }
              />
              <TextField
                required
                label="Bank name"
                value={form.bankName}
                onChange={(event) => updateForm("bankName", event.target.value)}
              />
              <TextField
                required
                label="Bank account number"
                autoComplete="off"
                slotProps={{ htmlInput: { minLength: 8 } }}
                value={form.accountNumber}
                onChange={(event) =>
                  updateForm("accountNumber", event.target.value)
                }
              />
              <TextField
                required
                label="IFSC code"
                autoComplete="off"
                slotProps={{
                  htmlInput: { pattern: "[A-Za-z]{4}0[A-Za-z0-9]{6}" },
                }}
                value={form.ifscCode}
                onChange={(event) => updateForm("ifscCode", event.target.value)}
              />
              <div className="flex gap-3 sm:col-span-2">
                <Button
                  type="button"
                  fullWidth
                  onClick={() => {
                    setRegistering(false);
                    setRegistrationError(null);
                  }}
                >
                  Back to sign in
                </Button>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={registeringBusy}
                >
                  {registeringBusy ? (
                    <CircularProgress size={22} color="inherit" />
                  ) : (
                    "Create seller account"
                  )}
                </Button>
              </div>
            </form>
          </>
        ) : (
          <>
            <header>
              <h1 className="text-2xl font-bold">Seller sign in</h1>
              <p className="mt-2 text-sm text-gray-600">
                Sign in to manage your store and products.
              </p>
            </header>
            {loginError && <Alert severity="error">{loginError}</Alert>}
            <form className="space-y-4" onSubmit={(event) => void sendOtp(event)}>
              <TextField
                fullWidth
                required
                type="email"
                label="Email"
                autoComplete="email"
                value={loginEmail}
                disabled={otpSent}
                onChange={(event) => {
                  setLoginEmail(event.target.value);
                  setOtpSent(false);
                  setOtp("");
                  setLoginError(null);
                }}
              />
              <Button
                type="submit"
                fullWidth
                variant="outlined"
                disabled={loginBusy}
              >
                {loginBusy ? (
                  <CircularProgress size={22} />
                ) : otpSent ? (
                  "Resend verification code"
                ) : (
                  "Send verification code"
                )}
              </Button>
            </form>
            {otpSent && (
              <form className="space-y-4" onSubmit={(event) => void verifyOtp(event)}>
                <TextField
                  fullWidth
                  required
                  label="Verification code"
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value)}
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={loginBusy}
                >
                  {loginBusy ? (
                    <CircularProgress size={22} color="inherit" />
                  ) : (
                    "Verify and sign in"
                  )}
                </Button>
                <Button
                  type="button"
                  fullWidth
                  disabled={loginBusy}
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                    setLoginError(null);
                  }}
                >
                  Change email
                </Button>
              </form>
            )}
            <p className="text-center text-sm text-gray-600">
              New to Shopora?{" "}
              <button
                type="button"
                className="font-medium text-primary-color"
                onClick={() => {
                  setRegistering(true);
                  setRegistrationSuccess(null);
                }}
              >
                Create a seller account
              </button>
            </p>
          </>
        )}
      </section>
      <aside className="hidden self-center border-l border-gray-200 pl-10 lg:block">
        <p className="font-semibold text-primary-color">SELL ON SHOPORA</p>
        <h2 className="mt-4 text-4xl font-semibold text-gray-900">
          Grow your business with Shopora
        </h2>
        <p className="mt-4 leading-7 text-gray-600">
          List products, manage orders, and keep track of your store from one
          place.
        </p>
      </aside>
    </main>
  );
};

export default BecomeSeller;
