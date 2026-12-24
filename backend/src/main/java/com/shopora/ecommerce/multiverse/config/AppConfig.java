package com.shopora.ecommerce.multiverse.config;

import jakarta.servlet.Filter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.www.BasicAuthenticationFilter;
import org.springframework.http.HttpHeaders;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
public class AppConfig {
@Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, CorsConfigurationSource corsConfigurationSource) throws Exception{
        http.sessionManagement(management-> management.sessionCreationPolicy(
                SessionCreationPolicy.STATELESS
        )).authorizeRequests(authorize->authorize
                .requestMatchers(HttpMethod.POST, "/sellers/login", "/sellers").permitAll()
                .requestMatchers(HttpMethod.GET, "/sellers/profile", "/sellers/report", "/sellers/products").hasAuthority("ROLE_SELLER")
                .requestMatchers(HttpMethod.GET, "/sellers/orders").hasAuthority("ROLE_SELLER")
                .requestMatchers(HttpMethod.GET, "/sellers").hasAuthority("ROLE_ADMIN")
                .requestMatchers(HttpMethod.GET, "/sellers/*").hasAuthority("ROLE_ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/sellers/products/**").hasAuthority("ROLE_SELLER")
                .requestMatchers(HttpMethod.DELETE, "/sellers/**").hasAuthority("ROLE_ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/seller/*/status/*").hasAuthority("ROLE_ADMIN")
                .requestMatchers("/api/seller/orders", "/api/seller/orders/**", "/api/transaction/seller").hasAuthority("ROLE_SELLER")
                .requestMatchers("/api/transaction").hasAuthority("ROLE_ADMIN")
                .requestMatchers("/admin/**").hasAuthority("ROLE_ADMIN")
                .requestMatchers("/api/coupons/admin/**").hasAuthority("ROLE_ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/assistant/chat").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/products/*/reviews").hasAuthority("ROLE_CUSTOMER")
                .requestMatchers(HttpMethod.POST, "/home/categories").hasAuthority("ROLE_ADMIN")
                .requestMatchers("/sellers/**").hasAuthority("ROLE_SELLER")
                .requestMatchers("/users/**").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/products/*/reviews").permitAll()
                .requestMatchers("/api/**").authenticated()
                .requestMatchers("/auth/**").permitAll()
                .anyRequest().permitAll()
        ).addFilterBefore((Filter) new JwtTokenValidator(), BasicAuthenticationFilter.class).csrf(csrf->csrf.disable())
                .cors(cors-> cors.configurationSource(corsConfigurationSource));
        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins:http://localhost:3000,http://localhost:3001}")
            String allowedOrigins
    ){
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .toList());
        configuration.setAllowedOriginPatterns(List.of(
                "http://localhost:*",
                "https://*.vercel.app"
        ));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        configuration.setAllowCredentials(false);
        configuration.setExposedHeaders(List.of(HttpHeaders.AUTHORIZATION));
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
    @Bean
    PasswordEncoder passwordEncode(){
    return new BCryptPasswordEncoder();
    }
    @Bean
    public RestTemplate restTemplate(){
    return new RestTemplate();
    }
}
