package com.shopora.ecommerce.multiverse.response;

import lombok.Data;

@Data
public class SignupRequest {
    private  String email;
    private String fullname;
    private String mobile;
    private Integer age;
    private String otp;
}
