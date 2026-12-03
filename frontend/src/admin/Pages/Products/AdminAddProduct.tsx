import React from "react";
import { Alert } from "@mui/material";
import { AddProductForm } from "../../../seller/pages/Products/AddProduct";

const AdminAddProduct = () => (
  <section className="space-y-4">
    <div>
      <h1 className="text-2xl font-bold">Add a product</h1>
      <p className="mt-1 text-sm text-gray-600">
        Add a product on behalf of an active seller. Upload clear product photos
        before publishing.
      </p>
    </div>
    <Alert severity="info">
      Products are assigned to a seller so orders, inventory, and payouts remain
      connected to the correct store.
    </Alert>
    <div className="rounded-xl border bg-white shadow-sm">
      <AddProductForm adminMode />
    </div>
  </section>
);

export default AdminAddProduct;
