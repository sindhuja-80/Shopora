import React from "react";
import { Button } from "@mui/material";
import type { OrderAddress } from "../../../api/orders";

const UserAddressCard = ({
  address,
  onEdit,
}: {
  address: OrderAddress;
  onEdit: () => void;
}) => {
  return (
      <article className="flex items-start justify-between gap-4 rounded-md border p-5">
      <div className="flex gap-2">
        <div className="space-y-3 pt-1">
          <h1 className="font-semibold">{address.name}</h1>
          <p className="max-w-[500px]">
            {address.address}, {address.locality}, {address.city}, {address.state}{" "}
            {address.pincode}
          </p>
          <p>
            <strong>Mobile:</strong> {address.mobile}
          </p>
        </div>
      </div>
      <Button size="small" onClick={onEdit} aria-label={`Edit address for ${address.name}`}>
        Edit
      </Button>
    </article>
  )
}

export default UserAddressCard
