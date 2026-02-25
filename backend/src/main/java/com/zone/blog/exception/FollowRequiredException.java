package com.zone.blog.exception;

import java.util.UUID;

public class FollowRequiredException extends RuntimeException {

    private final UUID authorId;
    private final String username;

    public FollowRequiredException(UUID authorId, String username) {
        super("Follow required to access this post");
        this.authorId = authorId;
        this.username = username;
    }

    public UUID getAuthorId() {
        return authorId;
    }

    public String getUsername() {
        return username;
    }
}