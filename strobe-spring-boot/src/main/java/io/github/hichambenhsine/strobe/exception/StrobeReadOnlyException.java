package io.github.hichambenhsine.strobe.exception;

/**
 * Exception thrown when a mutating operation is attempted while Strobe is running in read-only mode.
 */
public class StrobeReadOnlyException extends RuntimeException {

    public StrobeReadOnlyException(String message) {
        super(message);
    }
}