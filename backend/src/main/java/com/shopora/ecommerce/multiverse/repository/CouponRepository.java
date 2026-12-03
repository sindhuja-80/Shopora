package com.shopora.ecommerce.multiverse.repository;

import com.shopora.ecommerce.multiverse.modal.Coupon;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CouponRepository extends JpaRepository<Coupon,Long> {
    Coupon findByCode(String code);
}
