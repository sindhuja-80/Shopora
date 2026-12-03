package com.shopora.ecommerce.multiverse.config;

import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AppConfigTest {
    @Test
    void corsConfigurationAllowsFrontendPreflightWithoutCredentials() {
        HttpServletRequest request = new MockHttpServletRequest("OPTIONS", "/products");
        CorsConfiguration configuration = new AppConfig()
                .corsConfigurationSource("http://localhost:3000,http://localhost:3001")
                .getCorsConfiguration(request);

        assertEquals(
                List.of("http://localhost:3000", "http://localhost:3001"),
                configuration.getAllowedOrigins()
        );
        assertEquals(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"),
                configuration.getAllowedMethods()
        );
        assertTrue(configuration.getAllowedHeaders().contains("Authorization"));
        assertTrue(configuration.getAllowedHeaders().contains("Content-Type"));
        assertFalse(configuration.getAllowCredentials());
    }
}
