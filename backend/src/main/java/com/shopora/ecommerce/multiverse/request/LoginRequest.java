package com.shopora.ecommerce.multiverse.request;

import lombok.Data;

@Data
public class LoginRequest {
    private String email;
    private  String otp;
}
