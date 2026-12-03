package com.shopora.ecommerce.multiverse.service.impl;

import com.shopora.ecommerce.multiverse.config.AdminAccessPolicy;
import com.shopora.ecommerce.multiverse.config.JwtProvider;
import com.shopora.ecommerce.multiverse.domain.USER_ROLE;
import com.shopora.ecommerce.multiverse.modal.Cart;
import com.shopora.ecommerce.multiverse.modal.Seller;
import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.modal.VerificationCode;
import com.shopora.ecommerce.multiverse.repository.CartRepository;
import com.shopora.ecommerce.multiverse.repository.SellerRepository;
import com.shopora.ecommerce.multiverse.repository.UserRepository;
import com.shopora.ecommerce.multiverse.repository.VerificationCodeRepository;
import com.shopora.ecommerce.multiverse.request.LoginRequest;
import com.shopora.ecommerce.multiverse.response.AuthResponse;
import com.shopora.ecommerce.multiverse.response.SignupRequest;
import com.shopora.ecommerce.multiverse.service.AuthService;
import com.shopora.ecommerce.multiverse.service.EmailService;
import com.shopora.ecommerce.multiverse.util.OtpUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final CartRepository cartRepository;
    private final JwtProvider jwtProvider;
    private final VerificationCodeRepository verificationCodeRepository;
    private final EmailService emailService;
    private final CustomUserServiceImpl customUserService;
    private final SellerRepository sellerRepository;
    private final AdminAccessPolicy adminAccessPolicy;


    @Override
    public boolean sentLoginOtp(String email,USER_ROLE role) throws Exception {
        String SIGNING_PREFIX="signing_";
        boolean signingEmail=email.startsWith(SIGNING_PREFIX);

        if(signingEmail){
            email=email.substring(SIGNING_PREFIX.length());
        }

        boolean newUser = false;
        if(role == USER_ROLE.ROLE_SELLER){
            Seller seller=sellerRepository.findByEmail(email);
            if(seller==null){
                throw new Exception("seller not found");
            }
        }else if(signingEmail){
            User user= userRepository.findByEmail(email);
            if(user==null){
                throw new Exception("user not exist with provided email");
            }
            if (user.getRole() != USER_ROLE.ROLE_ADMIN
                    && !adminAccessPolicy.isConfiguredAdmin(email)) {
                throw new BadCredentialsException("This account is not authorized as an administrator.");
            }
        } else if (role == USER_ROLE.ROLE_CUSTOMER) {
            User user = userRepository.findByEmail(email);
            if ((user != null && user.getRole() == USER_ROLE.ROLE_ADMIN)
                    || adminAccessPolicy.isConfiguredAdmin(email)) {
                throw new BadCredentialsException("Administrator accounts must use admin sign in.");
            }
            newUser = user == null;
        }
        VerificationCode isExist=verificationCodeRepository.findByEmail(email);
        if(isExist!=null){
            verificationCodeRepository.delete(isExist);
        }
        String otp= OtpUtil.generateOtp();

        VerificationCode verificationCode=new VerificationCode();
        verificationCode.setOtp(otp);
        verificationCode.setEmail(email);
        verificationCodeRepository.save(verificationCode);

        String subject="shopora login/signup otp";
        String text="your login/signup otp is = "+otp;

        try {
            emailService.sendVerificationOtpEmail(email,otp,subject,text);
        } catch (Exception exception) {
            verificationCodeRepository.delete(verificationCode);
            throw exception;
        }
        return newUser;
    }

    @Override
    public String createUser(SignupRequest req) throws Exception {

        VerificationCode verificationCode=verificationCodeRepository.findByEmail(req.getEmail());
        if(verificationCode==null || !verificationCode.getOtp().equals(req.getOtp())){
            throw new BadCredentialsException("The verification code is invalid or has expired.");
        }
User user= userRepository.findByEmail(req.getEmail());
if ((user != null && user.getRole() == USER_ROLE.ROLE_ADMIN)
        || adminAccessPolicy.isConfiguredAdmin(req.getEmail())) {
    throw new BadCredentialsException("Administrator accounts must use admin sign in.");
}
if(user==null){
    if (req.getMobile() == null || !req.getMobile().matches("^[6-9][0-9]{9}$")) {
        throw new IllegalArgumentException("A valid 10-digit mobile number is required to create an account.");
    }
    if (req.getAge() == null || req.getAge() < 1 || req.getAge() > 120) {
        throw new IllegalArgumentException("Enter a valid age between 1 and 120.");
    }
    User createdUser=new User();
    createdUser.setEmail(req.getEmail());
    createdUser.setFullName(req.getFullname());
    createdUser.setRole(USER_ROLE.ROLE_CUSTOMER);
    createdUser.setMobile(req.getMobile());
    createdUser.setAge(req.getAge());
    createdUser.setPassword(passwordEncoder.encode(req.getOtp()));

    user=userRepository.save(createdUser);

    Cart cart=new Cart();
    cart.setUser(user);
    cartRepository.save(cart);
}
List<GrantedAuthority> authorities=new ArrayList<>();
authorities.add(new SimpleGrantedAuthority(USER_ROLE.ROLE_CUSTOMER.toString()));
Authentication authentication=new UsernamePasswordAuthenticationToken(req.getEmail(),null,authorities);
        SecurityContextHolder.getContext().setAuthentication(authentication);
        return jwtProvider.generateToken(authentication);
    }

    @Override
    public AuthResponse signing(LoginRequest req) {
        String username=req.getEmail();
        String otp=req.getOtp();

        Authentication authentication=authenticate(username,otp);
        SecurityContextHolder.getContext().setAuthentication(authentication);

        String token=jwtProvider.generateToken(authentication);

        AuthResponse authResponse=new AuthResponse();
        authResponse.setJwt(token);
        authResponse.setMessage("Login Success");

        Collection<? extends GrantedAuthority> authorities=authentication.getAuthorities();
        String roleName=authorities.isEmpty()?null:authorities.iterator().next().getAuthority();
        authResponse.setRole(USER_ROLE.valueOf(roleName));

        return authResponse;
    }

    private Authentication authenticate(String username, String otp) {
      UserDetails userDetails= customUserService.loadUserByUsername(username);
         String SELLER_PREFIX="seller_";
        if(username.startsWith(SELLER_PREFIX)){
         username=username.substring(SELLER_PREFIX.length());
        }
        if(userDetails==null){
          throw  new BadCredentialsException("invaild username or password");
      }

      VerificationCode verificationCode=verificationCodeRepository.findByEmail(username);
      if(verificationCode==null || !verificationCode.getOtp().equals(otp)){
          throw new BadCredentialsException("wrong  otp");
      }
        return new UsernamePasswordAuthenticationToken(userDetails,null,userDetails.getAuthorities());
    }
}
