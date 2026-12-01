package io.github.hichambenhsine.strobe.controller;

import io.github.hichambenhsine.strobe.exception.StrobeCacheUnavailableException;
import io.github.hichambenhsine.strobe.exception.StrobeReadOnlyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Centralized RFC 9457 ProblemDetail exception handler scoped exclusively to Strobe controllers.
 * Remains strictly decoupled from optional ecosystem exceptions (such as DataAccessException).
 */
@RestControllerAdvice(basePackages = "io.github.hichambenhsine.strobe.controller")
public class StrobeExceptionHandler {

    @ExceptionHandler(IllegalArgumentException.class)
    public ProblemDetail handleBadRequest(IllegalArgumentException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    @ExceptionHandler(StrobeReadOnlyException.class)
    public ProblemDetail handleReadOnly(StrobeReadOnlyException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.FORBIDDEN, ex.getMessage());
    }

    @ExceptionHandler(StrobeCacheUnavailableException.class)
    public ProblemDetail handleCacheUnavailable(StrobeCacheUnavailableException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.SERVICE_UNAVAILABLE, ex.getMessage());
    }
}