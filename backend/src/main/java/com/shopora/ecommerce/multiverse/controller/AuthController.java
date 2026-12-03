package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.domain.USER_ROLE;
import com.shopora.ecommerce.multiverse.modal.VerificationCode;
import com.shopora.ecommerce.multiverse.repository.UserRepository;
import com.shopora.ecommerce.multiverse.request.LoginOtpRequest;
import com.shopora.ecommerce.multiverse.request.LoginRequest;
import com.shopora.ecommerce.multiverse.response.ApiResponse;
import com.shopora.ecommerce.multiverse.response.AuthResponse;
import com.shopora.ecommerce.multiverse.response.SignupRequest;
import com.shopora.ecommerce.multiverse.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {
    private final UserRepository userRepository;
    private final AuthService authService;
    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> createUserHandler(@RequestBody SignupRequest req) throws Exception {
        String jwt=authService.createUser(req);
        AuthResponse res=new AuthResponse();
        res.setJwt(jwt);
        res.setMessage("register success");
        res.setRole(USER_ROLE.ROLE_CUSTOMER);
       return ResponseEntity.ok(res);
    }
    @PostMapping("/sent/login-signup-otp")
    public ResponseEntity<ApiResponse> sentOtpHandler(@RequestBody LoginOtpRequest req) throws Exception {
        boolean newUser = authService.sentLoginOtp(req.getEmail(),req.getRole());
        ApiResponse res=new ApiResponse();

        res.setMessage("otp sent successfully");
        res.setNewUser(newUser);
        return ResponseEntity.ok(res);
    }
    @PostMapping("/signing")
    public ResponseEntity<AuthResponse> loginHandler(@RequestBody LoginRequest req) throws Exception {
        AuthResponse authResponse= authService.signing(req);

        return ResponseEntity.ok(authResponse);
    }
}
