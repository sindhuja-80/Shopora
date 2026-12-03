import React from "react";
import { Alert, CircularProgress } from "@mui/material";
import http from "../../../api/http";

interface AdminProfile {
  fullName: string;
  email: string;
  mobile: string;
}

const AdminAccount = () => {
  const [profile, setProfile] = React.useState<AdminProfile | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    http
      .get<AdminProfile>("/users/profile", { signal: controller.signal })
      .then(({ data }) => setProfile(data))
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load the administrator account."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="mx-auto w-full max-w-xl space-y-5">
      <h1 className="text-2xl font-bold">Administrator account</h1>
      {error && <Alert severity="error">{error}</Alert>}
      {loading ? (
        <div className="flex min-h-40 items-center justify-center" role="status">
          <CircularProgress />
        </div>
      ) : profile ? (
        <dl className="space-y-4 rounded-md border p-5">
          <div>
            <dt className="text-sm text-gray-500">Name</dt>
            <dd className="font-medium">{profile.fullName || "—"}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Email</dt>
            <dd className="font-medium">{profile.email || "—"}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Mobile</dt>
            <dd className="font-medium">{profile.mobile || "—"}</dd>
          </div>
        </dl>
      ) : null}
    </section>
  );
};

export default AdminAccount;
