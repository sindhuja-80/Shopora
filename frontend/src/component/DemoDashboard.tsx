import React from "react";
import {
  ArrowUpward,
  Inventory2,
  LocalShipping,
  Payments,
  ShoppingBag,
  Storefront,
} from "@mui/icons-material";
import { Button, Card, CardContent, Chip } from "@mui/material";
import { useNavigate } from "react-router-dom";

type DashboardVariant = "admin" | "seller";

const DemoDashboard = ({ variant }: { variant: DashboardVariant }) => {
  const navigate = useNavigate();
  const isSeller = variant === "seller";
  const metrics = isSeller
    ? [
        { label: "Sample revenue", value: "₹48,620", change: "+12.8%", icon: <Payments /> },
        { label: "Sample orders", value: "128", change: "+8.4%", icon: <ShoppingBag /> },
        { label: "Sample products", value: "36", change: "4 low stock", icon: <Inventory2 /> },
        { label: "To be shipped", value: "12", change: "This week", icon: <LocalShipping /> },
      ]
    : [
        { label: "Sample gross sales", value: "₹8,42,650", change: "+14.2%", icon: <Payments /> },
        { label: "Sample orders", value: "1,284", change: "+9.6%", icon: <ShoppingBag /> },
        { label: "Active sellers", value: "48", change: "+3 this month", icon: <Storefront /> },
        { label: "Listed products", value: "2,416", change: "+8.1%", icon: <Inventory2 /> },
      ];
  const bars = [42, 64, 50, 76, 57, 86, 69];
  const quickActions = isSeller
    ? [
        { label: "Add product", path: "/seller/add-product" },
        { label: "Manage orders", path: "/seller/orders" },
        { label: "View products", path: "/seller/products" },
      ]
    : [
        { label: "Manage sellers", path: "/admin" },
        { label: "Manage deals", path: "/admin/deals" },
        { label: "Manage coupons", path: "/admin/coupons" },
      ];

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {isSeller ? "Seller dashboard" : "Admin dashboard"}
          </h1>
          <p className="mt-1 text-gray-500">A quick overview of your Shopora store.</p>
        </div>
        <Chip label="DEMO DATA — SAMPLE METRICS" color="warning" variant="outlined" />
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.label} variant="outlined">
            <CardContent className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-gray-500">{metric.label}</p>
                <p className="mt-2 text-2xl font-bold">{metric.value}</p>
                <p className="mt-2 flex items-center gap-1 text-xs text-teal-700">
                  <ArrowUpward fontSize="inherit" /> {metric.change}
                </p>
              </div>
              <span className="rounded-lg bg-teal-50 p-2 text-teal-700">{metric.icon}</span>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <Card variant="outlined" className="lg:col-span-2">
          <CardContent>
            <h2 className="font-semibold">Weekly sales trend <span className="text-sm font-normal text-gray-500">(sample)</span></h2>
            <div className="mt-6 flex h-48 items-end justify-around gap-3 border-b border-l px-3">
              {bars.map((height, index) => (
                <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <div
                    className="w-full max-w-12 rounded-t bg-teal-600"
                    style={{ height: `${height}%` }}
                    aria-label={`Sample sales bar ${index + 1}`}
                  />
                  <span className="mb-1 text-xs text-gray-500">
                    {["M", "T", "W", "T", "F", "S", "S"][index]}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card variant="outlined">
          <CardContent className="space-y-4">
            <h2 className="font-semibold">Quick actions</h2>
            {quickActions.map((action) => (
              <Button
                key={action.path}
                fullWidth
                variant="outlined"
                onClick={() => navigate(action.path)}
              >
                {action.label}
              </Button>
            ))}
            <p className="text-xs text-gray-500">
              These example figures are illustrative and are not live account data.
            </p>
          </CardContent>
        </Card>
      </section>
    </main>
  );
};

export default DemoDashboard;
