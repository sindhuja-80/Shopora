import React from "react";
import {
  Alert,
  Button,
  CircularProgress,
  TextField,
} from "@mui/material";
import {
  getSellerProfile,
  updateSellerProfile,
  type SellerProfile,
} from "../../../api/seller";

const Profile = () => {
  const [profile, setProfile] = React.useState<SellerProfile | null>(null);
  const [sellerName, setSellerName] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);

  const loadProfile = React.useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const current = await getSellerProfile(signal);
      setProfile(current);
      setSellerName(current.sellerName ?? "");
    } catch (requestError) {
      if (signal?.aborted) return;
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load your seller profile."
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const controller = new AbortController();
    void loadProfile(controller.signal);
    return () => controller.abort();
  }, [loadProfile]);

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await updateSellerProfile(sellerName.trim());
      setProfile(updated);
      setSellerName(updated.sellerName ?? sellerName.trim());
      setMessage("Profile updated.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex min-h-48 items-center justify-center" role="status"><CircularProgress /></div>;
  }

  return (
    <section className="mx-auto w-full max-w-xl space-y-5">
      <h1 className="text-2xl font-bold">Seller profile</h1>
      {error && <Alert severity="error">{error}</Alert>}
      {message && <Alert severity="success">{message}</Alert>}
      {profile && (
        <form onSubmit={(event) => void saveProfile(event)} className="space-y-4 rounded-md border p-5">
          <TextField
            required
            fullWidth
            label="Seller name"
            value={sellerName}
            onChange={(event) => setSellerName(event.target.value)}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded border p-3">
              <p className="text-sm text-gray-500">Account type</p>
              <p className="font-medium">Seller</p>
            </div>
            <div className="rounded border p-3">
              <p className="text-sm text-gray-500">Email verification</p>
              <p className="font-medium">
                {profile.emailVerified ? "Verified" : "Pending"}
              </p>
            </div>
            <div className="rounded border p-3 sm:col-span-2">
              <p className="text-sm text-gray-500">Account status</p>
              <p className="font-medium">
                {profile.accountStatus.replace(/_/g, " ")}
              </p>
            </div>
          </div>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? <CircularProgress size={20} color="inherit" /> : "Save profile"}
          </Button>
        </form>
      )}
    </section>
  );
};

export default Profile;
