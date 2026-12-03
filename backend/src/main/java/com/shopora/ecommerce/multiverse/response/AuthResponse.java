package com.shopora.ecommerce.multiverse.response;

import com.shopora.ecommerce.multiverse.domain.USER_ROLE;
import lombok.Data;

@Data
public class AuthResponse {
    private String jwt;
    private  String message;
    private USER_ROLE role;

}
