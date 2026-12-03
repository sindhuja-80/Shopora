import { Alert, Button, CircularProgress } from "@mui/material";
import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { addCustomerAddress, getCustomerProfile, updateCustomerAddress } from "../../../api/users";
import UserAddressCard from "./UserAddressCard";
import AddressForm from "../Checkout/AddressForm";
import type { OrderAddress } from "../../../api/orders";
import type { SavedAddress } from "../../../api/users";

const Address = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [addresses, setAddresses] = React.useState<SavedAddress[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingAddress, setEditingAddress] = React.useState<OrderAddress | null>(null);
  const [saving, setSaving] = React.useState(false);

  const reloadAddresses = React.useCallback(() => {
    setLoading(true);
    setError(null);
    return getCustomerProfile()
      .then((profile) => setAddresses(profile.addresses ?? []))
      .catch((requestError: unknown) => {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load your addresses."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    void reloadAddresses();
  }, [reloadAddresses]);

  const handleSave = async (address: Omit<OrderAddress, "id">) => {
    setSaving(true);
    setError(null);
    try {
      const saved = editingAddress?.id
        ? await updateCustomerAddress(editingAddress.id, address)
        : await addCustomerAddress(address);
      setAddresses((current) =>
        editingAddress?.id
          ? current.map((item) => item.id === saved.id ? saved : item)
          : [...current, saved]
      );
      setFormOpen(false);
      setEditingAddress(null);
      if (searchParams.get("next") === "/checkout") {
        navigate("/checkout", { replace: true });
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to save this address."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-10" role="status">
        <CircularProgress />
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Saved addresses</h1>
        <Button
          variant="contained"
          onClick={() => {
            setEditingAddress(null);
            setError(null);
            setFormOpen(true);
          }}
        >
          Add address
        </Button>
      </div>
      {error && <Alert severity="error">{error}</Alert>}
      {addresses.length > 0 ? (
        addresses.map((address, index) => (
          <UserAddressCard
            key={address.id ?? `${address.pincode}-${index}`}
            address={address}
            onEdit={() => {
              setEditingAddress(address);
              setError(null);
              setFormOpen(true);
            }}
          />
        ))
      ) : (
        <p className="rounded border p-8 text-center text-gray-600">
          No saved addresses yet. Add one here to select it at checkout.
        </p>
      )}
      <AddressForm
        open={formOpen}
        initialAddress={editingAddress}
        submitting={saving}
        error={formOpen ? error : null}
        onCancel={() => {
          setFormOpen(false);
          setEditingAddress(null);
          setError(null);
        }}
        onSubmit={(address) => void handleSave(address)}
      />
    </div>
  )
}

export default Address
