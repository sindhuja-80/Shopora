package com.shopora.ecommerce.multiverse.repository;

import com.shopora.ecommerce.multiverse.modal.Order;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order,Long> {
    @EntityGraph(attributePaths = {
            "orderItems",
            "orderItems.product",
            "orderItems.product.category",
            "orderItems.product.seller",
            "shippingAddress"
    })
    List<Order> findByUserId(Long userId);

    @EntityGraph(attributePaths = {
            "orderItems",
            "orderItems.product",
            "orderItems.product.category",
            "orderItems.product.seller",
            "shippingAddress"
    })
    List<Order> findBySellerId(Long sellerId);

    @EntityGraph(attributePaths = {
            "orderItems",
            "orderItems.product",
            "orderItems.product.category",
            "orderItems.product.seller",
            "shippingAddress"
    })
    java.util.Optional<Order> findDetailedById(Long id);
}
