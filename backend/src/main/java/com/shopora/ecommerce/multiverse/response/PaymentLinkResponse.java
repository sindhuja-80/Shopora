package com.shopora.ecommerce.multiverse.response;

import lombok.Data;

@Data
public class PaymentLinkResponse {
    private String payment_link_url;
    private String payment_link_id;
    private String message;
}
