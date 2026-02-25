package com.zone.blog.exception;

import java.time.Instant;

public class ErrorResponse {
    private final String message;
    private final Instant timestamp;
    private final int status;

    public ErrorResponse(String message, Instant timestamp, int status) {
        this.message = message;
        this.timestamp = timestamp;
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public int getStatus() {
        return status;
    }
}
