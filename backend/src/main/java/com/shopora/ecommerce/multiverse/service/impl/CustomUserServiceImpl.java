package com.shopora.ecommerce.multiverse.service.impl;

import com.shopora.ecommerce.multiverse.config.AdminAccessPolicy;
import com.shopora.ecommerce.multiverse.domain.USER_ROLE;
import com.shopora.ecommerce.multiverse.modal.Seller;
import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.repository.SellerRepository;
import com.shopora.ecommerce.multiverse.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
@RequiredArgsConstructor
@Service
public class CustomUserServiceImpl  implements UserDetailsService {
    private final UserRepository userRepository;
    private static final String SELLER_PREFIX="seller_";
    private final SellerRepository sellerRepository;
    private final AdminAccessPolicy adminAccessPolicy;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
       if(username.startsWith(SELLER_PREFIX)){
           String actualUsername=username.substring(SELLER_PREFIX.length());
           Seller seller=sellerRepository.findByEmail(actualUsername);

           if(seller!=null){
               return buildUserDetails(seller.getEmail(),seller.getPassword(),USER_ROLE.ROLE_SELLER);
           }
       }else{
           User user = userRepository.findByEmail(username);
           if(user!=null){
               USER_ROLE role = user.getRole() == USER_ROLE.ROLE_ADMIN
                       || adminAccessPolicy.isConfiguredAdmin(user.getEmail())
                       ? USER_ROLE.ROLE_ADMIN
                       : user.getRole();
               return buildUserDetails(user.getEmail(),user.getPassword(),role);
           }
       }
        throw new UsernameNotFoundException("user or seller not found with email"+username);
    }
    private UserDetails buildUserDetails(String email, String password, USER_ROLE role){
        if(role==null) role=USER_ROLE.ROLE_CUSTOMER;

        List<GrantedAuthority> authorityList=new ArrayList<>();
        authorityList.add(new SimpleGrantedAuthority(role.toString()));
        return new org.springframework.security.core.userdetails.User(email,password,authorityList);
    }
}
