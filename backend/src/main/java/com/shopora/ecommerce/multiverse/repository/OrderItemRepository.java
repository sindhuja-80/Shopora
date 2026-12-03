package com.shopora.ecommerce.multiverse.repository;

import com.shopora.ecommerce.multiverse.modal.Order;
import com.shopora.ecommerce.multiverse.modal.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemRepository extends JpaRepository<OrderItem,Long> {
    boolean existsByProductId(Long productId);
}
