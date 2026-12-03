package com.shopora.ecommerce.multiverse.request;

import com.shopora.ecommerce.multiverse.modal.Address;
import com.shopora.ecommerce.multiverse.modal.PaymentMethod;

public record CreateOrderRequest(Address shippingAddress, PaymentMethod paymentMethod) {
}
