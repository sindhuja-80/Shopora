package com.shopora.ecommerce.multiverse.controller;

import com.razorpay.PaymentLink;
import com.shopora.ecommerce.multiverse.domain.OrderStatus;
import com.shopora.ecommerce.multiverse.domain.PaymentStatus;
import com.shopora.ecommerce.multiverse.modal.*;
import com.shopora.ecommerce.multiverse.repository.PaymentOrderRepository;
import com.shopora.ecommerce.multiverse.request.CreateOrderRequest;
import com.shopora.ecommerce.multiverse.response.PaymentLinkResponse;
import com.shopora.ecommerce.multiverse.response.OrderResponse;
import com.shopora.ecommerce.multiverse.response.OrderResponse.OrderItemResponse;
import com.shopora.ecommerce.multiverse.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;
import com.shopora.ecommerce.multiverse.modal.SellerReport;
import java.util.List;
import java.util.Set;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;
    private final UserService userService;
    private final CartService cartService;
    private final SellerService sellerService;
    private final SellerReportService sellerReportService;
    private final PaymentService paymentService;
    private final PaymentOrderRepository paymentOrderRepository;

    @PostMapping
    public ResponseEntity<PaymentLinkResponse> createOrderHandler(
            @RequestBody CreateOrderRequest request,
            @RequestHeader("Authorization") String jwt
    ) throws Exception{
        if (request.shippingAddress() == null || request.paymentMethod() == null) {
            return ResponseEntity.badRequest().build();
        }
        User  user=userService.findUserByJwtToken(jwt);
        Cart cart=cartService.findUserCart(user);
        if (cart.getCartItems().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        Set<Order> orders=orderService.createOrder(
                user,
                request.shippingAddress(),
                cart,
                request.paymentMethod()
        );

        PaymentLinkResponse res=new PaymentLinkResponse();

        if (request.paymentMethod() == PaymentMethod.CASH_ON_DELIVERY) {
            for (Order order : orders) {
                Seller seller = sellerService.getSellerById(order.getSellerId());
                SellerReport report = sellerReportService.setSellerReport(seller);
                report.setTotalOrders((report.getTotalOrders() == null ? 0 : report.getTotalOrders()) + 1);
                sellerReportService.updateSellerReport(report);
            }
            res.setMessage("Order placed. Payment is due on delivery.");
            cartService.clearUserCart(user);
            return ResponseEntity.ok(res);
        }

        PaymentOrder paymentOrder=paymentService.createOrder(user,orders);
        paymentOrder.setPaymentMethod(request.paymentMethod());
        paymentOrderRepository.save(paymentOrder);

        if(request.paymentMethod().equals(PaymentMethod.RAZORPAY)){
            PaymentLink payment=paymentService.createRazorpayPaymentLink(user,
                    paymentOrder.getAmount(),
                    paymentOrder.getId());

            String paymentUrl=payment.get("short_url");
            String paymentUrlId=payment.get("id");

            res.setPayment_link_url(paymentUrl);
            res.setPayment_link_id(paymentUrlId);
            res.setMessage("Redirecting to Razorpay.");

            paymentOrder.setPaymentLinkId(paymentUrlId);
            paymentOrderRepository.save(paymentOrder);

        }
        else{
            com.stripe.model.checkout.Session session=paymentService.createStripePaymentSession(user,
                    paymentOrder.getAmount(),
                    paymentOrder);

            res.setPayment_link_url(session.getUrl());
            res.setPayment_link_id(session.getId());
            res.setMessage("Redirecting to Stripe.");
            paymentOrder.setPaymentLinkId(session.getId());
            paymentOrderRepository.save(paymentOrder);
        }
        return new ResponseEntity<>(res, HttpStatus.OK);

    }
    @GetMapping("/user")
    public ResponseEntity<List<OrderResponse>> usersOrderHistoryHandler(
            @RequestHeader("Authorization") String jwt
    )throws  Exception{
        User user=userService.findUserByJwtToken(jwt);
        List<OrderResponse> orders=orderService.usersOrdersHistory(user.getId())
                .stream()
                .map(OrderResponse::from)
                .toList();
        return new ResponseEntity<>(orders,HttpStatus.OK);
    }
    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrderById(@PathVariable Long orderId,@RequestHeader("Authorization") String jwt) throws Exception{
        User user=userService.findUserByJwtToken(jwt);
        Order order=orderService.findOrderById(orderId);
        if (order.getUser() == null || order.getUser().getId() != user.getId()) {
            throw new AccessDeniedException("This order does not belong to the signed-in customer.");
        }
        return new ResponseEntity<>(OrderResponse.from(order),HttpStatus.OK);
    }

    @GetMapping("/item/{orderItemId}")
    public ResponseEntity<OrderItemResponse> getOrderItemById(@PathVariable Long orderItemId,@RequestHeader("Authorization")String jwt) throws Exception{
        User user=userService.findUserByJwtToken(jwt);
        OrderItem orderItem=orderService.getOrderItemById(orderItemId);
        if (orderItem.getUserId() == null || orderItem.getUserId() != user.getId()) {
            throw new AccessDeniedException("This order item does not belong to the signed-in customer.");
        }
        return new ResponseEntity<>(OrderItemResponse.from(orderItem),HttpStatus.OK);
    }
    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<OrderResponse> cancelOrder(@PathVariable Long orderId,@RequestHeader("Authorization") String jwt) throws Exception{
        User user=userService.findUserByJwtToken(jwt);
        Order requestedOrder = orderService.findOrderById(orderId);
        if (requestedOrder.getUser() == null || requestedOrder.getUser().getId() != user.getId()) {
            throw new AccessDeniedException("This order does not belong to the signed-in customer.");
        }
        if (requestedOrder.getOrderStatus() == OrderStatus.SHIPPED
                || requestedOrder.getOrderStatus() == OrderStatus.DELIVERED
                || requestedOrder.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new IllegalArgumentException("This order can no longer be cancelled.");
        }
        if (requestedOrder.getPaymentStatus() == PaymentStatus.COMPLETED) {
            if (requestedOrder.getPaymentMethod() != PaymentMethod.STRIPE) {
                throw new IllegalArgumentException(
                        "This payment method cannot be refunded automatically. Contact Shopora support."
                );
            }
            paymentService.refundStripeOrder(requestedOrder);
        }
        Order order=orderService.cancelOrder(orderId,user);

        Seller seller = sellerService.getSellerById(order.getSellerId());
        SellerReport report = sellerReportService.setSellerReport(seller);

        report.setCanceledOrders((report.getCanceledOrders() == null ? 0 : report.getCanceledOrders()) + 1);
        if (requestedOrder.getPaymentStatus() == PaymentStatus.REFUNDED) {
            long totalRefunds = (report.getTotalRefunds() == null ? 0 : report.getTotalRefunds())
                    + requestedOrder.getTotalSellingPrice();
            report.setTotalRefunds(totalRefunds);
            report.setNetEarnings(
                    (report.getTotalEarnings() == null ? 0 : report.getTotalEarnings())
                            - totalRefunds
                            - (report.getTotalTax() == null ? 0 : report.getTotalTax())
            );
        }

        sellerReportService.updateSellerReport(report);


        return ResponseEntity.ok(OrderResponse.from(order));
    }

}
