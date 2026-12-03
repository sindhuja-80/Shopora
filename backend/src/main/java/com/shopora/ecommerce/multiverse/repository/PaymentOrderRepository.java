package com.shopora.ecommerce.multiverse.repository;

import com.shopora.ecommerce.multiverse.modal.PaymentOrder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentOrderRepository extends JpaRepository<PaymentOrder,Long> {
    PaymentOrder findByPaymentLinkId(String PaymentId);

}
