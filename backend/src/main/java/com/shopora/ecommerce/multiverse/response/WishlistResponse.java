package com.shopora.ecommerce.multiverse.response;

import com.shopora.ecommerce.multiverse.modal.Wishlist;

import java.util.List;

public record WishlistResponse(List<ProductResponse> products) {
    public static WishlistResponse from(Wishlist wishlist) {
        return new WishlistResponse(
                wishlist.getProducts().stream().map(ProductResponse::from).toList()
        );
    }
}
