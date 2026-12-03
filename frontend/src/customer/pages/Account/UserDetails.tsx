import { Alert, CircularProgress, Divider } from "@mui/material";
import React from "react";
import { getCustomerProfile } from "../../../api/users";
import ProfileFieldCard from "../../../component/ProfileFieldCard";

const UserDetails = () => {
  const [profile, setProfile] = React.useState<{
    fullName: string;
    email: string;
    mobile: string;
    age: number | null;
  } | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    getCustomerProfile()
      .then((result) => {
        if (active) {
          setProfile(result);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load your profile."
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (error && !profile) return <Alert severity="error">{error}</Alert>;
  if (!profile) {
    return (
      <div className="flex justify-center py-10" role="status">
        <CircularProgress />
      </div>
    );
  }

  return (
    <div className="flex justify-center py-10">
      <div className="w-full lg:w-[70%]">
        {error && <Alert className="mb-4" severity="error">{error}</Alert>}
        <div className="flex items-center justify-between pb-3">
          <h1 className="text-2xl font-bold text-gray-800">Personal details</h1>
        </div>
        <div className="rounded-md border bg-white shadow-md">
            <ProfileFieldCard keys="Name" value={profile.fullName || "—"} />
            <Divider />
            <ProfileFieldCard keys="Email" value={profile.email || "—"} />
            <Divider />
            <ProfileFieldCard keys="Mobile" value={profile.mobile || "—"} />
            <Divider />
            <ProfileFieldCard keys="Age" value={profile.age ? String(profile.age) : "—"} />
        </div>
      </div>
    </div>
  )
}

export default UserDetails
