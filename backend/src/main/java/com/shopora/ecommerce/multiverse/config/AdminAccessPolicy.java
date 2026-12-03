package com.shopora.ecommerce.multiverse.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class AdminAccessPolicy {
    private final Set<String> configuredAdminEmails;

    public AdminAccessPolicy(@Value("${app.admin.emails:}") String configuredAdminEmails) {
        this.configuredAdminEmails = Arrays.stream(configuredAdminEmails.split(","))
                .map(String::trim)
                .filter(email -> !email.isEmpty())
                .map(email -> email.toLowerCase(Locale.ROOT))
                .collect(Collectors.toUnmodifiableSet());
    }

    public boolean isConfiguredAdmin(String email) {
        return email != null
                && configuredAdminEmails.contains(email.trim().toLowerCase(Locale.ROOT));
    }
}
