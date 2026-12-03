package com.shopora.ecommerce.multiverse.service.impl;

import com.shopora.ecommerce.multiverse.domain.OrderStatus;
import com.shopora.ecommerce.multiverse.domain.PaymentStatus;
import com.shopora.ecommerce.multiverse.modal.*;
import com.shopora.ecommerce.multiverse.repository.AddressRepository;
import com.shopora.ecommerce.multiverse.repository.CartRepository;
import com.shopora.ecommerce.multiverse.repository.OrderItemRepository;
import com.shopora.ecommerce.multiverse.repository.OrderRepository;
import com.shopora.ecommerce.multiverse.repository.UserRepository;
import com.shopora.ecommerce.multiverse.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {
    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final AddressRepository addressRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;

    @Override
    public Set<Order> createOrder(User user, Address shippingAddress, Cart cart, PaymentMethod paymentMethod) {
        user = userRepository.findWithAddressesByEmail(user.getEmail());
        Address address = user.getAddresses().stream()
                .filter(saved -> sameAddress(saved, shippingAddress))
                .findFirst()
                .orElseGet(() -> addressRepository.save(shippingAddress));
        if (address.getId() == 0 || !user.getAddresses().contains(address)) {
            user.getAddresses().add(address);
            userRepository.save(user);
        }

        Map<Long,List<CartItem>> itemsBySeller=cart.getCartItems().stream().collect(Collectors.groupingBy(item->item.getProduct().getSeller().getId()));
        Set<Order> orders=new HashSet<>();
        for(Map.Entry<Long,List<CartItem>> entry:itemsBySeller.entrySet()){
            Long sellerId=entry.getKey();
            List<CartItem> items=entry.getValue();
            int totalMrpPrice=items.stream().mapToInt(CartItem::getMrpPrice).sum();
            int totalItem=items.stream().mapToInt(CartItem::getQuantity).sum();
            double couponFactor = 1 - cart.getCouponDiscountPercentage() / 100;
            int totalOrderPrice = items.stream()
                    .mapToInt(item -> (int) Math.round(item.getSellingPrice() * couponFactor))
                    .sum();

            Order createdOrder=new Order();
            createdOrder.setUser(user);
            createdOrder.setSellerId(sellerId);
            createdOrder.setTotalMrpPrice(totalMrpPrice);
            createdOrder.setTotalSellingPrice(totalOrderPrice);
            createdOrder.setDiscount(totalMrpPrice - totalOrderPrice);
            createdOrder.setTotalItem(totalItem);
            createdOrder.setShippingAddress(address);
            createdOrder.setPaymentMethod(paymentMethod);
            createdOrder.setOrderStatus(
                    paymentMethod == PaymentMethod.CASH_ON_DELIVERY
                            ? OrderStatus.PLACED
                            : OrderStatus.PENDING
            );
            createdOrder.getPaymentDetails().setStatus(PaymentStatus.PENDING);

            Order savedOrder=orderRepository.save(createdOrder);
            orders.add(savedOrder);
            List<OrderItem> orderItems=new ArrayList<>();

            for(CartItem item:items){
                OrderItem orderItem=new OrderItem();
                orderItem.setOrder(savedOrder);
                orderItem.setMrpPrice(item.getMrpPrice());
                orderItem.setProduct(item.getProduct());
                orderItem.setQuantity(item.getQuantity());
                orderItem.setSize(item.getSize());
                orderItem.setUserId(item.getUserId());
                orderItem.setSellingPrice((int) Math.round(item.getSellingPrice() * couponFactor));

                savedOrder.getOrderItems().add(orderItem);

             OrderItem savedOrderItem=orderItemRepository.save(orderItem);
             orderItems.add(savedOrderItem);
            }
        }
        return orders;
    }

    private static boolean sameAddress(Address saved, Address incoming) {
        return Objects.equals(saved.getName(), incoming.getName())
                && Objects.equals(saved.getMobile(), incoming.getMobile())
                && Objects.equals(saved.getAddress(), incoming.getAddress())
                && Objects.equals(saved.getLocality(), incoming.getLocality())
                && Objects.equals(saved.getCity(), incoming.getCity())
                && Objects.equals(saved.getState(), incoming.getState())
                && Objects.equals(saved.getPincode(), incoming.getPincode());
    }

    @Override
    public Order findOrderById(long id) throws Exception {
        return orderRepository.findDetailedById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order " + id + " was not found."
                ));
    }

    @Override
    public List<Order> usersOrdersHistory(Long userId) {
        return orderRepository.findByUserId(userId).stream()
                .filter(order ->
                        order.getPaymentStatus() == PaymentStatus.COMPLETED
                                || order.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY
                                || order.getOrderStatus() == OrderStatus.CANCELLED
                )
                .toList();
    }

    @Override
    public List<Order> sellersOrder(Long sellerId) {
        return orderRepository.findBySellerId(sellerId).stream()
                .filter(order ->
                        order.getPaymentStatus() == PaymentStatus.COMPLETED
                                || order.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY
                                || order.getOrderStatus() == OrderStatus.CANCELLED
                )
                .toList();
    }

    @Override
    public Order updateOrderStatus(Long orderId, OrderStatus orderStatus) throws Exception {
        Order order=findOrderById(orderId);
        order.setOrderStatus(orderStatus);
        if (orderStatus == OrderStatus.DELIVERED
                && order.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY) {
            order.setPaymentStatus(PaymentStatus.COMPLETED);
            order.getPaymentDetails().setStatus(PaymentStatus.COMPLETED);
        }
        return orderRepository.save(order);
    }

    @Override
    public Order cancelOrder(Long orderId, User user) throws Exception {
        Order order=findOrderById(orderId);
        if(!Objects.equals(user.getId(), order.getUser().getId())){
            throw new Exception("you dont have acess to this order");
        }
        if (order.getOrderStatus() == OrderStatus.DELIVERED
                || order.getOrderStatus() == OrderStatus.SHIPPED
                || order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new IllegalArgumentException("This order can no longer be cancelled.");
        }
        if (order.getPaymentStatus() == PaymentStatus.PENDING
                && order.getPaymentMethod() != PaymentMethod.CASH_ON_DELIVERY) {
            throw new IllegalArgumentException(
                    "Unpaid online orders cannot be cancelled here. Close the payment page and contact support if needed."
            );
        }
        order.setOrderStatus(OrderStatus.CANCELLED);
        return orderRepository.save(order);
    }

    @Override
    public OrderItem getOrderItemById(Long id) throws Exception {
        return orderItemRepository.findById(id).orElseThrow(()-> new Exception("order item not exist..."));
    }
}
