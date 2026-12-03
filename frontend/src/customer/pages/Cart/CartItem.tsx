import { Add, Close, Remove } from "@mui/icons-material";
import { Button, Divider, IconButton } from "@mui/material";
import React from "react";
import type { CartItem as CartItemModel } from "../../../api/cart";

interface CartItemProps {
  item: CartItemModel;
  onQuantityChange: (itemId: number, quantity: number) => void;
  onRemove: (itemId: number) => void;
  busy: boolean;
}

const CartItem = ({ item, onQuantityChange, onRemove, busy }: CartItemProps) => (
  <article className="relative rounded-md border">
    <div className="flex gap-4 p-5">
      {item.product.images[0] ? (
        <img
          className="h-24 w-24 rounded-md object-contain"
          src={item.product.images[0]}
          alt={item.product.title}
        />
      ) : (
        <div className="flex h-24 w-24 items-center justify-center rounded bg-gray-100 text-xs text-gray-500">
          No image
        </div>
      )}
      <div className="min-w-0 flex-1 space-y-2">
        <h2 className="font-semibold">{item.product.title}</h2>
        <p className="text-sm text-gray-600">{item.product.description}</p>
        {item.size && <p className="text-sm text-gray-500">Size: {item.size}</p>}
        <p className="text-sm text-gray-500">
          {item.product.quantity} available
        </p>
      </div>
      <IconButton
        aria-label={`Remove ${item.product.title} from bag`}
        onClick={() => onRemove(item.id)}
        disabled={busy}
        className="!absolute !right-1 !top-1"
      >
        <Close />
      </IconButton>
    </div>
    <Divider />
    <div className="flex items-center justify-between p-3">
      <div className="flex items-center gap-2">
        <Button
          aria-label={`Decrease ${item.product.title} quantity`}
          disabled={busy || item.quantity <= 1}
          onClick={() => onQuantityChange(item.id, item.quantity - 1)}
        >
          <Remove />
        </Button>
        <span aria-live="polite">{item.quantity}</span>
        <Button
          aria-label={`Increase ${item.product.title} quantity`}
          disabled={busy || item.quantity >= item.product.quantity}
          onClick={() => onQuantityChange(item.id, item.quantity + 1)}
        >
          <Add />
        </Button>
      </div>
      <p className="pr-3 font-medium">
        ₹{item.sellingPrice.toLocaleString("en-IN")}
      </p>
    </div>
  </article>
);

export default CartItem;
