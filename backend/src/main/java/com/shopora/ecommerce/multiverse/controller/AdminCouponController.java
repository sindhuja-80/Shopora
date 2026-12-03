package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.modal.Cart;
import com.shopora.ecommerce.multiverse.modal.Coupon;
import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.service.CartService;
import com.shopora.ecommerce.multiverse.service.CouponService;
import com.shopora.ecommerce.multiverse.service.UserService;
import com.shopora.ecommerce.multiverse.response.CartResponse;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/coupons")
public class AdminCouponController {
    private final CouponService couponService;
    private final UserService userService;
    private final CartService cartService;

    @PostMapping("/apply")
    public ResponseEntity<CartResponse> appluCoupon(
            @RequestParam String apply,
            @RequestParam String code,
            @RequestHeader("Authorization")String jwt
    )throws Exception{
        User user=userService.findUserByJwtToken(jwt);
        Cart cart;

        if(apply.equals("true")){
            cart=couponService.applyCoupon(code,user);
        }else{
            cart=couponService.removeCoupon(code,user);
        }
        return ResponseEntity.ok(CartResponse.from(cart));
    }

    @GetMapping("/available")
    public ResponseEntity<List<AvailableCouponResponse>> getAvailableCoupons() {
        LocalDate today = LocalDate.now();
        return ResponseEntity.ok(couponService.findAllCoupon().stream()
                .filter(Coupon::isActive)
                .filter(coupon -> coupon.getValidityStartDate() != null
                        && coupon.getValidityExpireDate() != null
                        && !today.isBefore(coupon.getValidityStartDate())
                        && !today.isAfter(coupon.getValidityExpireDate()))
                .map(coupon -> new AvailableCouponResponse(
                        coupon.getId(),
                        coupon.getCode(),
                        coupon.getDiscountPercentage(),
                        coupon.getMinimumOrderValue(),
                        coupon.getValidityExpireDate()
                ))
                .toList());
    }

    public record AvailableCouponResponse(
            Long id,
            String code,
            double discountPercentage,
            double minimumOrderValue,
            LocalDate validityExpireDate
    ) {
    }

//    Admin create
    @PostMapping("/admin/create")
    public  ResponseEntity<Coupon> createCoupon(
            @RequestBody Coupon coupon
    ){
        Coupon createdCoupon=couponService.createCoupon(coupon);
        return ResponseEntity.ok(createdCoupon);
    }

    @DeleteMapping("/admin/delete/{id}")
    public ResponseEntity<?> deleteCoupon(@PathVariable Long id) throws Exception {
        couponService.deleteCoupon(id);
        return ResponseEntity.ok("coupon delete successfully");
    }

    @GetMapping("/admin/all")
    public ResponseEntity<List<Coupon>> getAllCoupons(){
        List<Coupon> coupons=couponService.findAllCoupon();
        return ResponseEntity.ok(coupons);
    }
}
