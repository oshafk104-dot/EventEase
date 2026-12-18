package com.lnt.eventops.exception;

/**
 * Thrown when an operation violates a business rule
 * (e.g. venue/speaker overlap, capacity exceeded, invalid dates)
 * -> mapped to HTTP 409 Conflict.
 */
public class BusinessRuleException extends RuntimeException {
    public BusinessRuleException(String message) {
        super(message);
    }
}
