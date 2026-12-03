import React from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import type { OrderAddress } from "../../../api/orders";

type AddressFormValues = Omit<OrderAddress, "id">;

const emptyAddress: AddressFormValues = {
  name: "",
  mobile: "",
  locality: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

const AddressForm = ({
  open,
  initialAddress,
  submitting,
  error,
  onCancel,
  onSubmit,
}: {
  open: boolean;
  initialAddress?: OrderAddress | null;
  submitting: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (address: AddressFormValues) => void;
}) => {
  const [values, setValues] = React.useState<AddressFormValues>(emptyAddress);

  React.useEffect(() => {
    if (!open) return;
    setValues(initialAddress ? {
      name: initialAddress.name,
      mobile: initialAddress.mobile,
      locality: initialAddress.locality,
      address: initialAddress.address,
      city: initialAddress.city,
      state: initialAddress.state,
      pincode: initialAddress.pincode,
    } : emptyAddress);
  }, [initialAddress, open]);

  const update = (field: keyof AddressFormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  return (
    <Dialog open={open} onClose={onCancel} fullWidth maxWidth="sm">
      <DialogTitle>{initialAddress ? "Edit address" : "Add address"}</DialogTitle>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(values);
        }}
      >
        <DialogContent className="space-y-4">
          {error && <Alert severity="error">{error}</Alert>}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField required label="Full name" value={values.name} onChange={(event) => update("name", event.target.value)} />
            <TextField required label="Mobile number" type="tel" slotProps={{ htmlInput: { pattern: "[6-9][0-9]{9}" } }} value={values.mobile} onChange={(event) => update("mobile", event.target.value)} />
            <TextField required label="Address" className="sm:col-span-2" value={values.address} onChange={(event) => update("address", event.target.value)} />
            <TextField required label="Locality" value={values.locality} onChange={(event) => update("locality", event.target.value)} />
            <TextField required label="City" value={values.city} onChange={(event) => update("city", event.target.value)} />
            <TextField required label="State" value={values.state} onChange={(event) => update("state", event.target.value)} />
            <TextField required label="PIN code" slotProps={{ htmlInput: { pattern: "[1-9][0-9]{5}" } }} value={values.pincode} onChange={(event) => update("pincode", event.target.value)} />
          </div>
        </DialogContent>
        <DialogActions className="px-6 pb-5">
          <Button onClick={onCancel} disabled={submitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? "Saving..." : initialAddress ? "Save changes" : "Save address"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AddressForm;
