package com.shopora.ecommerce.multiverse.service;

import com.shopora.ecommerce.multiverse.domain.OrderStatus;
import com.shopora.ecommerce.multiverse.modal.*;

import java.util.List;
import java.util.Set;

public interface OrderService {
    Set<Order> createOrder(User user, Address shippingAddress, Cart cart, PaymentMethod paymentMethod);
    Order findOrderById(long id) throws Exception;
    List<Order> usersOrdersHistory(Long userId);
    List<Order> sellersOrder(Long sellerId);
    Order updateOrderStatus(Long orderId, OrderStatus orderStatus) throws Exception;
    Order cancelOrder(Long orderId,User user) throws Exception;
    OrderItem getOrderItemById(Long id) throws Exception;
}
