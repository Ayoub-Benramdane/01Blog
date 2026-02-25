package com.zone.blog.exception;

import java.time.Instant;
import java.util.UUID;

public class FollowRequiredErrorResponse extends ErrorResponse {
    private final UUID author;
    private final String name;

    public FollowRequiredErrorResponse(String message, Instant timestamp, int status, UUID author, String name) {
        super(message, timestamp, status);
        this.author = author;
        this.name = name;
    }

    public UUID getAuthor() {
        return author;
    }

    public String getName() {
        return name;
    }
}
