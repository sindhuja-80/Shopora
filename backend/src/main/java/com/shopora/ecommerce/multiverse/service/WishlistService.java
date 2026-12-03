package com.shopora.ecommerce.multiverse.service;

import com.shopora.ecommerce.multiverse.modal.Product;
import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.modal.Wishlist;

public interface WishlistService {
    Wishlist createWishList(User user);
    Wishlist getWishListByUserId(User user);
    Wishlist addProductToWishlist(User user, Product product);
    Wishlist removeProductFromWishlist(User user, Product product);


}
