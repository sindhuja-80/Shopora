package com.shopora.ecommerce.multiverse.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ApiExceptionHandlerTest {
    private final ApiExceptionHandler handler = new ApiExceptionHandler();

    @Test
    void invalidVerificationCodeReturnsUnauthorized() {
        assertEquals(
                HttpStatus.UNAUTHORIZED,
                handler.handleAuthenticationException().getStatusCode()
        );
    }

    @Test
    void mailDeliveryFailureReturnsServiceUnavailable() {
        var response = handler.handleEmailDeliveryException();
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertEquals(
                "Email delivery is unavailable. Check the mail server configuration and try again.",
                response.getBody().get("message")
        );
    }

    @Test
    void missingMailCredentialsReturnActionableMessage() {
        var response = handler.handleOtpMailConfigurationException();
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertEquals(
                "OTP email is not configured. Set MAIL_USERNAME and MAIL_PASSWORD in the backend run configuration, then restart it.",
                response.getBody().get("message")
        );
    }

    @Test
    void rejectedMailCredentialsReturnProviderSpecificMessage() {
        var response = handler.handleMailAuthenticationException();
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertEquals(
                "The email provider rejected the credentials. For Gmail, use a Google App Password and restart the backend.",
                response.getBody().get("message")
        );
    }

    @Test
    void responseStatusExceptionPreservesNotFoundReason() {
        var response = handler.handleResponseStatusException(
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Order 102 was not found.")
        );

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertEquals("Order 102 was not found.", response.getBody().get("message"));
    }
}
