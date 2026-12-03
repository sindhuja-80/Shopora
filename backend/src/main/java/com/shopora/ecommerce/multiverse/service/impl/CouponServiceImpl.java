package com.shopora.ecommerce.multiverse.service.impl;

import com.shopora.ecommerce.multiverse.modal.Cart;
import com.shopora.ecommerce.multiverse.modal.Coupon;
import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.repository.CartRepository;
import com.shopora.ecommerce.multiverse.repository.CouponRepository;
import com.shopora.ecommerce.multiverse.repository.UserRepository;
import com.shopora.ecommerce.multiverse.service.CouponService;
import com.shopora.ecommerce.multiverse.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;
@Service
@RequiredArgsConstructor
public class CouponServiceImpl implements CouponService {
    private final CouponRepository couponRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final CartService cartService;

    @Override
    @Transactional
    public Cart applyCoupon(String code, User user) throws Exception {
        Coupon coupon = couponRepository.findByCode(code.trim().toUpperCase());
        Cart cart = cartService.findUserCart(user);
        if (coupon == null) {
            throw new IllegalArgumentException("Coupon code is not valid.");
        }
        if (cart.getCouponCode() != null) {
            throw new IllegalArgumentException("Remove the current coupon before applying another.");
        }
        if (user.getUsedCoupons().contains(coupon)) {
            throw new IllegalArgumentException("This coupon has already been used on your account.");
        }
        double subtotal = cart.getCartItems().stream()
                .mapToDouble(item -> item.getSellingPrice() == null ? 0 : item.getSellingPrice())
                .sum();
        if (subtotal < coupon.getMinimumOrderValue()) {
            throw new IllegalArgumentException(
                    "Your item total must be at least ₹" + coupon.getMinimumOrderValue() + " to use this coupon."
            );
        }
        LocalDate today = LocalDate.now();
        if (!coupon.isActive()
                || today.isBefore(coupon.getValidityStartDate())
                || today.isAfter(coupon.getValidityExpireDate())) {
            throw new IllegalArgumentException("This coupon is not active or has expired.");
        }
        if (coupon.getDiscountPercentage() <= 0 || coupon.getDiscountPercentage() > 100) {
            throw new IllegalArgumentException("This coupon has an invalid discount.");
        }

        cart.setCouponCode(coupon.getCode());
        cart.setCouponDiscountPercentage(coupon.getDiscountPercentage());
        user.getUsedCoupons().add(coupon);
        userRepository.save(user);
        return cartRepository.save(cartService.findUserCart(user));
    }

    @Override
    @Transactional
    public Cart removeCoupon(String code, User user) throws Exception {
        Cart cart = cartService.findUserCart(user);
        if (cart.getCouponCode() == null
                || !cart.getCouponCode().equalsIgnoreCase(code.trim())) {
            throw new IllegalArgumentException("No matching coupon is applied to this cart.");
        }
        Coupon coupon = couponRepository.findByCode(cart.getCouponCode());
        if (coupon != null) {
            user.getUsedCoupons().remove(coupon);
            userRepository.save(user);
        }
        cart.setCouponCode(null);
        cart.setCouponDiscountPercentage(0);
        cart.setCouponDiscountAmount(0);
        return cartRepository.save(cartService.findUserCart(user));
    }

    @Override
    public Coupon findCouponById(Long id) throws Exception {
        return couponRepository.findById(id).orElseThrow(()->new Exception("coupon not found.."));
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    public Coupon createCoupon(Coupon coupon) {
        return couponRepository.save(coupon);
    }

    @Override
    public List<Coupon> findAllCoupon() {
        return couponRepository.findAll();
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteCoupon(Long id) throws Exception {
        findCouponById(id);
        couponRepository.deleteById(id);
    }
}
