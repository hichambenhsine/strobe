package io.github.hichambenhsine.strobe.service;

import io.github.hichambenhsine.strobe.config.StrobeProperties;
import io.github.hichambenhsine.strobe.exception.StrobeReadOnlyException;

/**
 * Centralized write-access guard enforcing strobe.read-only mode across mutating controllers.
 */
public class StrobeWriteGuard {

    private final StrobeProperties properties;

    public StrobeWriteGuard(StrobeProperties properties) {
        this.properties = properties;
    }

    /**
     * Validates that mutating operations are permitted under current configuration.
     *
     * @throws StrobeReadOnlyException if strobe.read-only is enabled.
     */
    public void assertWritable() {
        if (properties.isReadOnly()) {
            throw new StrobeReadOnlyException(
                    "Write operation rejected: Strobe is currently configured in read-only mode"
            );
        }
    }
}