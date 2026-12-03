package com.shopora.ecommerce.multiverse.request;

import lombok.Data;

@Data
public class AddItemRequest {
    private String size;
    private int quantity;
    private long productId;
}
