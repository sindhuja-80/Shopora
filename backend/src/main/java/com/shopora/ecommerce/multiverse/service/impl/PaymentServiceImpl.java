package com.shopora.ecommerce.multiverse.service.impl;

import com.razorpay.Payment;
import com.razorpay.PaymentLink;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.shopora.ecommerce.multiverse.domain.PaymentOrderStatus;
import com.shopora.ecommerce.multiverse.domain.PaymentStatus;
import com.shopora.ecommerce.multiverse.modal.Order;
import com.shopora.ecommerce.multiverse.modal.PaymentOrder;
import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.repository.OrderRepository;
import com.shopora.ecommerce.multiverse.repository.PaymentOrderRepository;
import com.shopora.ecommerce.multiverse.service.PaymentService;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;
import com.stripe.model.Refund;
import com.stripe.param.checkout.SessionCreateParams;
import com.stripe.param.RefundCreateParams;
import com.stripe.net.RequestOptions;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {
    private final PaymentOrderRepository paymentOrderRepository;
    private final OrderRepository orderRepository;
    @Value("${razorpay.api-key:}")
    private String apiKey;
    @Value("${razorpay.api-secret:}")
    private String apiSecret;
    @Value("${stripe.secret-key:}")
    private String stripeSecretKey;
    @Value("${app.frontend-url:http://localhost:3000}")
    private String frontendUrl;


    @Override
    public PaymentOrder createOrder(User user, Set<Order> orders) {
        Long amount=orders.stream().mapToLong(Order::getTotalSellingPrice).sum();
        PaymentOrder paymentOrder=new PaymentOrder();
        paymentOrder.setAmount(amount);
        paymentOrder.setUser(user);
        paymentOrder.setOrders(orders);
        return paymentOrderRepository.save(paymentOrder);
    }

    @Override
    public PaymentOrder getPaymentOrderById(Long orderId) throws Exception {

        return paymentOrderRepository.findById(orderId).orElseThrow(()-> new Exception("payment order not found"));
    }

    @Override
    public PaymentOrder getPaymentOrderByPaymentId(String orderId) throws Exception {
        PaymentOrder paymentOrder=paymentOrderRepository.findByPaymentLinkId(orderId);
        if(paymentOrder==null){
            throw new Exception("payment order not found with provided  payment link");
        }
        return paymentOrder;
    }

    @Override
    public Boolean ProceedPaymentOrder(PaymentOrder paymentOrder, String paymentId, String paymentLinkId) throws RazorpayException {
        if (paymentOrder.getStatus().equals(PaymentOrderStatus.PENDING)){
            requireRazorpayCredentials();
            RazorpayClient razorpay=new RazorpayClient(apiKey,apiSecret);

            Payment payment=razorpay.payments.fetch(paymentId);

            String status=payment.get("status");
            if(status.equals("captured")){
                Set<Order> orders=paymentOrder.getOrders();
                for (Order order:orders){
                    order.setPaymentStatus(PaymentStatus.COMPLETED);
                    order.getPaymentDetails().setStatus(PaymentStatus.COMPLETED);
                    order.setOrderStatus(com.shopora.ecommerce.multiverse.domain.OrderStatus.PLACED);
                    orderRepository.save(order);
                }
                paymentOrder.setStatus(PaymentOrderStatus.SUCCESS);
                paymentOrderRepository.save(paymentOrder);
                return true;
            }
            paymentOrder.setStatus(PaymentOrderStatus.FAILED);
            paymentOrder.getOrders().forEach(order -> {
                order.setPaymentStatus(PaymentStatus.FAILED);
                order.getPaymentDetails().setStatus(PaymentStatus.FAILED);
                orderRepository.save(order);
            });
            paymentOrderRepository.save(paymentOrder);
            return false;
        }
        return false;
    }

    @Override
    public PaymentLink createRazorpayPaymentLink(User user, Long amount, Long orderId) throws RazorpayException {
        requireRazorpayCredentials();
        amount=amount*100;
        try{
            RazorpayClient razorpay=new RazorpayClient(apiKey,apiSecret);
            JSONObject paymentLinkRequest=new JSONObject();
            paymentLinkRequest.put("amount",amount);
            paymentLinkRequest.put("currency","INR");
            JSONObject customer=new JSONObject();
            customer.put("name",user.getFullName());
            customer.put("email",user.getEmail());
            paymentLinkRequest.put("customer",customer);

            JSONObject notify=new JSONObject();
            notify.put("email",true);
            paymentLinkRequest.put("notify",notify);
            paymentLinkRequest.put("callback_url",frontendUrl + "/payment-success?orderId=" + orderId);
            paymentLinkRequest.put("callback_method","get");
            PaymentLink paymentLink=razorpay.paymentLink.create(paymentLinkRequest);
            return paymentLink;
        }catch (Exception e){
            System.out.println(e.getMessage());
            throw new RazorpayException(e.getMessage());
        }
    }

    @Override
    public Session createStripePaymentSession(User user, Long amount, PaymentOrder paymentOrder) throws StripeException {
        if (stripeSecretKey == null || stripeSecretKey.isBlank()) {
            throw new IllegalStateException("Configure STRIPE_SECRET_KEY before using Stripe checkout.");
        }
        Stripe.apiKey=stripeSecretKey;
        SessionCreateParams params= SessionCreateParams.builder().addPaymentMethodType(SessionCreateParams.PaymentMethodType.CARD)
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setClientReferenceId(String.valueOf(paymentOrder.getId()))
                .setCustomerEmail(user.getEmail())
                .setSuccessUrl(frontendUrl + "/payment-success?session_id={CHECKOUT_SESSION_ID}")
                .setCancelUrl(frontendUrl + "/checkout?payment=cancelled")
                .addLineItem(SessionCreateParams.LineItem.builder()
                        .setQuantity(1L)
                        .setPriceData(SessionCreateParams.LineItem.PriceData.builder()
                        .setCurrency("inr")
                        .setUnitAmount(amount*100)
                        .setProductData(
                                SessionCreateParams.LineItem.PriceData.ProductData.builder().setName("shopora payment").build()
                        ).build()
                ).build()
                ).build();
        return Session.create(params);
    }

    @Override
    public Boolean proceedStripePaymentOrder(PaymentOrder paymentOrder, String sessionId) throws StripeException {
        if (stripeSecretKey == null || stripeSecretKey.isBlank()) {
            throw new IllegalStateException("Configure STRIPE_SECRET_KEY before verifying Stripe checkout.");
        }
        Stripe.apiKey = stripeSecretKey;
        Session session = Session.retrieve(sessionId);
        if (!String.valueOf(paymentOrder.getId()).equals(session.getClientReferenceId())
                || !"paid".equals(session.getPaymentStatus())) {
            return false;
        }
        if (paymentOrder.getStatus() == PaymentOrderStatus.SUCCESS) {
            return true;
        }
        if (paymentOrder.getStatus() != PaymentOrderStatus.PENDING) {
            return false;
        }

        for (Order order : paymentOrder.getOrders()) {
            order.setPaymentStatus(PaymentStatus.COMPLETED);
            order.getPaymentDetails().setStatus(PaymentStatus.COMPLETED);
            order.getPaymentDetails().setPaymentId(session.getPaymentIntent());
            order.setOrderStatus(com.shopora.ecommerce.multiverse.domain.OrderStatus.PLACED);
            orderRepository.save(order);
        }
        paymentOrder.setStatus(PaymentOrderStatus.SUCCESS);
        paymentOrderRepository.save(paymentOrder);
        return true;
    }

    @Override
    public void refundStripeOrder(Order order) throws StripeException {
        if (stripeSecretKey == null || stripeSecretKey.isBlank()) {
            throw new IllegalStateException("Configure STRIPE_SECRET_KEY before refunding Stripe payments.");
        }
        String paymentIntentId = order.getPaymentDetails().getPaymentId();
        if (paymentIntentId == null || paymentIntentId.isBlank()) {
            throw new IllegalArgumentException("The Stripe payment reference is missing; contact support for a refund.");
        }
        Stripe.apiKey = stripeSecretKey;
        RefundCreateParams params = RefundCreateParams.builder()
                .setPaymentIntent(paymentIntentId)
                .setAmount(order.getTotalSellingPrice().longValue() * 100)
                .build();
        RequestOptions options = RequestOptions.builder()
                .setIdempotencyKey("shopora-order-" + order.getId() + "-refund")
                .build();
        Refund.create(params, options);
        order.setPaymentStatus(PaymentStatus.REFUNDED);
        order.getPaymentDetails().setStatus(PaymentStatus.REFUNDED);
        orderRepository.save(order);
    }

    private void requireRazorpayCredentials() throws RazorpayException {
        if (apiKey == null || apiKey.isBlank() || apiSecret == null || apiSecret.isBlank()) {
            throw new RazorpayException(
                    "Configure RAZORPAY_API_KEY and RAZORPAY_API_SECRET before using Razorpay checkout."
            );
        }
    }
}
