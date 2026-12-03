package com.shopora.ecommerce.multiverse.service;

import com.shopora.ecommerce.multiverse.modal.Cart;
import com.shopora.ecommerce.multiverse.modal.CartItem;
import com.shopora.ecommerce.multiverse.modal.Product;
import com.shopora.ecommerce.multiverse.modal.User;

public interface CartService {
    public CartItem addCartItem(User user, Product product, String size, int quantity) ;
    public Cart findUserCart(User user);
    public void clearUserCart(User user);
}
