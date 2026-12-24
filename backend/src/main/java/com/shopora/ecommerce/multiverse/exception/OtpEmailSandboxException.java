package com.shopora.ecommerce.multiverse.exception;

public class OtpEmailSandboxException extends RuntimeException {
    public OtpEmailSandboxException() {
        super(
                "Email delivery is limited by the provider sandbox. "
                + "Use the verified account email until a custom sending domain is connected."
        );
    }
}
