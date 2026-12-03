package com.shopora.ecommerce.multiverse.service;

import com.razorpay.PaymentLink;
import com.razorpay.RazorpayException;
import com.shopora.ecommerce.multiverse.modal.Order;
import com.shopora.ecommerce.multiverse.modal.PaymentOrder;
import com.shopora.ecommerce.multiverse.modal.User;
import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;

import java.util.Set;

public interface PaymentService {
    PaymentOrder createOrder(User user, Set<Order> orders);
    PaymentOrder getPaymentOrderById(Long orderId) throws Exception;
    PaymentOrder getPaymentOrderByPaymentId(String orderId) throws Exception;
    Boolean ProceedPaymentOrder(PaymentOrder paymentOrder,String paymentId,String paymentLinkId) throws RazorpayException;
    PaymentLink createRazorpayPaymentLink(User user,Long amount,Long orderId) throws RazorpayException;
    Session createStripePaymentSession(User user, Long amount, PaymentOrder paymentOrder) throws StripeException;
    Boolean proceedStripePaymentOrder(PaymentOrder paymentOrder, String sessionId) throws StripeException;
    void refundStripeOrder(Order order) throws StripeException;
}
