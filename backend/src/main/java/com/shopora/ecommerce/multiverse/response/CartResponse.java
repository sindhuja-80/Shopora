package com.shopora.ecommerce.multiverse.response;

import com.shopora.ecommerce.multiverse.modal.Cart;
import com.shopora.ecommerce.multiverse.modal.CartItem;

import java.util.List;

public record CartResponse(
        double totalSellingPrice,
        int totalItem,
        int discount,
        int totalMrpPrice,
        String couponCode,
        double couponDiscountAmount,
        List<CartItemResponse> cartItems
) {
    public static CartResponse from(Cart cart) {
        return new CartResponse(
                cart.getTotalSellingPrice(),
                cart.getTotalItem(),
                cart.getDiscount(),
                cart.getTotalMrpPrice(),
                cart.getCouponCode(),
                cart.getCouponDiscountAmount(),
                cart.getCartItems().stream()
                        .map(CartItemResponse::from)
                        .toList()
        );
    }

    public record CartItemResponse(
            long id,
            String size,
            int quantity,
            Integer mrpPrice,
            Integer sellingPrice,
            ProductResponse product
    ) {
        private static CartItemResponse from(CartItem item) {
            return new CartItemResponse(
                    item.getId(),
                    item.getSize(),
                    item.getQuantity(),
                    item.getMrpPrice(),
                    item.getSellingPrice(),
                    ProductResponse.from(item.getProduct())
            );
        }
    }
}
