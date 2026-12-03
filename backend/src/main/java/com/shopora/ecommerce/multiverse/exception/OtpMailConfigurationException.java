package com.shopora.ecommerce.multiverse.exception;

public class OtpMailConfigurationException extends RuntimeException {
    public OtpMailConfigurationException() {
        super("OTP email credentials are not configured.");
    }
}
