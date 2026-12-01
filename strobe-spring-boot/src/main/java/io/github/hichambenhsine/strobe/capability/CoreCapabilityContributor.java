package io.github.hichambenhsine.strobe.capability;

import io.github.hichambenhsine.strobe.config.StrobeProperties;
import io.github.hichambenhsine.strobe.model.StrobeCoreStatus;
import io.github.hichambenhsine.strobe.spi.StrobeCapabilityContributor;

/**
 * Capability contributor exposing core Strobe governance flags (such as read-only mode).
 */
public class CoreCapabilityContributor implements StrobeCapabilityContributor {

    private final StrobeProperties properties;

    public CoreCapabilityContributor(StrobeProperties properties) {
        this.properties = properties;
    }

    @Override
    public String getCapabilityName() {
        return "core";
    }

    @Override
    public Object getCapabilityStatus() {
        return new StrobeCoreStatus(properties.isReadOnly());
    }
}