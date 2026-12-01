package io.github.hichambenhsine.strobe.model;

/**
 * Strongly-typed contract representing core Strobe governance and security policies.
 *
 * @param readOnly Indicates whether mutating operations are blocked via strobe.read-only.
 */
public record StrobeCoreStatus(
        boolean readOnly
) {}