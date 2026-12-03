package com.shopora.ecommerce.multiverse.config;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AdminAccessPolicyTest {
    @Test
    void matchesConfiguredEmailsWithoutCaseOrWhitespaceSensitivity() {
        AdminAccessPolicy policy = new AdminAccessPolicy(" admin@example.com, other@example.com ");

        assertTrue(policy.isConfiguredAdmin("ADMIN@example.com"));
        assertTrue(policy.isConfiguredAdmin(" other@example.com "));
        assertFalse(policy.isConfiguredAdmin("user@example.com"));
        assertFalse(policy.isConfiguredAdmin(null));
    }

    @Test
    void emptyConfigurationDoesNotGrantAdminAccess() {
        AdminAccessPolicy policy = new AdminAccessPolicy("");

        assertFalse(policy.isConfiguredAdmin("admin@example.com"));
    }
}
