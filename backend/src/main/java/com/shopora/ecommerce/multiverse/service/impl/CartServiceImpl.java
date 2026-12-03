package com.shopora.ecommerce.multiverse.service.impl;

import com.shopora.ecommerce.multiverse.modal.Cart;
import com.shopora.ecommerce.multiverse.modal.CartItem;
import com.shopora.ecommerce.multiverse.modal.Product;
import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.repository.CartItemRepository;
import com.shopora.ecommerce.multiverse.repository.CartRepository;
import com.shopora.ecommerce.multiverse.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;


    @Override
    public CartItem addCartItem(User user, Product product, String size, int quantity) {
        if (quantity < 1) {
            throw new IllegalArgumentException("Quantity must be at least one");
        }
        Cart cart=findUserCart(user);
        CartItem isPresent=cartItemRepository.findByCartAndProductAndSize(cart,product,size);
        int updatedQuantity = quantity + (isPresent == null ? 0 : isPresent.getQuantity());
        if (updatedQuantity > product.getQuantity()) {
            throw new IllegalArgumentException("Requested quantity exceeds available stock");
        }
        CartItem cartItem = isPresent == null ? new CartItem() : isPresent;
        cartItem.setProduct(product);
        cartItem.setQuantity(updatedQuantity);
        cartItem.setUserId(user.getId());
        cartItem.setSize(size);
        cartItem.setSellingPrice(updatedQuantity * product.getSellingPrice());
        cartItem.setMrpPrice(updatedQuantity * product.getMrpPrice());

        if (isPresent == null) {
            cart.getCartItems().add(cartItem);
            cartItem.setCart(cart);
        }
        return cartItemRepository.save(cartItem);
    }

    @Override
    public Cart findUserCart(User user) {
        Cart cart=cartRepository.findByUserId(user.getId());
        if (cart == null) {
            cart = new Cart();
            cart.setUser(user);
            cart = cartRepository.save(cart);
        }
        int totalPrice=0;
        int totalDiscountedPrice=0;
        int totalItem=0;
        for(CartItem cartItem:cart.getCartItems()){
            totalPrice += cartItem.getMrpPrice();
            totalDiscountedPrice += cartItem.getSellingPrice();
            totalItem += cartItem.getQuantity();
        }
        double couponFactor = 1 - cart.getCouponDiscountPercentage() / 100;
        int totalAfterCoupon = cart.getCartItems().stream()
                .mapToInt(item -> (int) Math.round(item.getSellingPrice() * couponFactor))
                .sum();
        cart.setCouponDiscountAmount(totalDiscountedPrice - totalAfterCoupon);
        cart.setTotalMrpPrice(totalPrice);
        cart.setTotalItem(totalItem);
        cart.setTotalSellingPrice(totalAfterCoupon);
        cart.setDiscount(calculateDiscountPercentage(totalPrice,totalDiscountedPrice));
        cart.setTotalItem(totalItem);
        return cart;
    }

    @Override
    public void clearUserCart(User user) {
        Cart cart = findUserCart(user);
        cart.getCartItems().clear();
        cart.setTotalMrpPrice(0);
        cart.setTotalSellingPrice(0);
        cart.setTotalItem(0);
        cart.setDiscount(0);
        cart.setCouponCode(null);
        cart.setCouponDiscountPercentage(0);
        cart.setCouponDiscountAmount(0);
        cartRepository.save(cart);
    }

    private int calculateDiscountPercentage(int mrpPrice, int sellingPrice) {
        if(mrpPrice<=0){
          return 0;
        }
        double discount=mrpPrice-sellingPrice;
        double discountPercentage=(discount/mrpPrice)*100;
        return (int) discountPercentage;
    }


}
