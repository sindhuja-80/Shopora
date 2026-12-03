package com.shopora.ecommerce.multiverse.response;

import com.shopora.ecommerce.multiverse.modal.Address;
import com.shopora.ecommerce.multiverse.modal.Order;
import com.shopora.ecommerce.multiverse.modal.OrderItem;
import com.shopora.ecommerce.multiverse.modal.PaymentMethod;

import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        long id,
        String orderStatus,
        String paymentStatus,
        LocalDateTime orderDate,
        LocalDateTime deliverDate,
        double totalMrpPrice,
        Integer totalSellingPrice,
        Integer discount,
        int totalItem,
        PaymentMethod paymentMethod,
        AddressResponse shippingAddress,
        List<OrderItemResponse> orderItems
) {
    public static OrderResponse from(Order order) {
        return new OrderResponse(
                order.getId(),
                order.getOrderStatus() == null ? null : order.getOrderStatus().name(),
                order.getPaymentStatus() == null ? null : order.getPaymentStatus().name(),
                order.getOrderDate(),
                order.getDeliverDate(),
                order.getTotalMrpPrice(),
                order.getTotalSellingPrice(),
                order.getDiscount(),
                order.getTotalItem(),
                order.getPaymentMethod(),
                AddressResponse.from(order.getShippingAddress()),
                order.getOrderItems().stream().map(OrderItemResponse::from).toList()
        );
    }

    public record AddressResponse(
            String name,
            String locality,
            String address,
            String city,
            String state,
            String pincode,
            String mobile
    ) {
        private static AddressResponse from(Address address) {
            if (address == null) return null;
            return new AddressResponse(
                    address.getName(),
                    address.getLocality(),
                    address.getAddress(),
                    address.getCity(),
                    address.getState(),
                    address.getPincode(),
                    address.getMobile()
            );
        }
    }

    public record OrderItemResponse(
            long id,
            ProductResponse product,
            String size,
            int quantity,
            Integer mrpPrice,
            Integer sellingPrice
    ) {
        public static OrderItemResponse from(OrderItem item) {
            return new OrderItemResponse(
                    item.getId(),
                    ProductResponse.from(item.getProduct()),
                    item.getSize(),
                    item.getQuantity(),
                    item.getMrpPrice(),
                    item.getSellingPrice()
            );
        }
    }
}
