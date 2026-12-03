package com.shopora.ecommerce.multiverse.request;

import com.shopora.ecommerce.multiverse.domain.USER_ROLE;
import lombok.Data;

@Data
public class LoginOtpRequest {
    private String email ;
    private String otp;
    private USER_ROLE role;


}
