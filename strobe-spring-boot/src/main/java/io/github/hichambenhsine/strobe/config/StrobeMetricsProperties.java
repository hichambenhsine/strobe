package io.github.hichambenhsine.strobe.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

/**
 * Module-specific configuration properties for Strobe live JVM metrics streaming.
 */
@ConfigurationProperties(prefix = "strobe.metrics")
public class StrobeMetricsProperties {

    private static final Duration MIN_INTERVAL = Duration.ofMillis(500);
    private static final Duration DEFAULT_INTERVAL = Duration.ofSeconds(2);

    /**
     * Sampling interval for live JVM metrics SSE streaming (minimum 500ms).
     */
    private Duration interval = DEFAULT_INTERVAL;

    public Duration getInterval() {
        return interval;
    }

    public void setInterval(Duration interval) {
        if (interval == null || interval.compareTo(MIN_INTERVAL) < 0) {
            throw new IllegalArgumentException("strobe.metrics.interval must be at least 500ms");
        }
        this.interval = interval;
    }
}