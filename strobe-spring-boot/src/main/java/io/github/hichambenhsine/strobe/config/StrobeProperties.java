package io.github.hichambenhsine.strobe.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Core global configuration properties for the Strobe platform.
 * Closed to module-specific settings; each optional module owns its dedicated properties class.
 */
@ConfigurationProperties(prefix = "strobe")
public class StrobeProperties {

    /**
     * Master switch to enable or disable all Strobe auto-configurations and endpoints.
     */
    private boolean enabled = true;

    /**
     * Enforces read-only mode across Strobe APIs, rejecting all mutating POST/PUT/DELETE operations.
     */
    private boolean readOnly = false;

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public boolean isReadOnly() {
        return readOnly;
    }

    public void setReadOnly(boolean readOnly) {
        this.readOnly = readOnly;
    }
}