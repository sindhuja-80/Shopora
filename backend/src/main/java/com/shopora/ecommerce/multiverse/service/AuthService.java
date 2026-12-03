package com.shopora.ecommerce.multiverse.service;

import com.shopora.ecommerce.multiverse.domain.USER_ROLE;
import com.shopora.ecommerce.multiverse.request.LoginRequest;
import com.shopora.ecommerce.multiverse.response.AuthResponse;
import com.shopora.ecommerce.multiverse.response.SignupRequest;

public interface AuthService {
    boolean sentLoginOtp(String email, USER_ROLE role) throws Exception;
    String createUser(SignupRequest req) throws Exception;
    AuthResponse signing(LoginRequest req);
}
