package com.shopora.ecommerce.multiverse.service;

import com.shopora.ecommerce.multiverse.modal.Cart;
import com.shopora.ecommerce.multiverse.modal.Coupon;
import com.shopora.ecommerce.multiverse.modal.User;

import java.util.List;

public interface CouponService {
    Cart applyCoupon(String code, User user) throws Exception;
    Cart removeCoupon(String code, User user) throws Exception;
    Coupon findCouponById(Long id) throws Exception;
    Coupon createCoupon(Coupon coupon);
    List<Coupon> findAllCoupon();
    void deleteCoupon(Long id) throws Exception;

}
