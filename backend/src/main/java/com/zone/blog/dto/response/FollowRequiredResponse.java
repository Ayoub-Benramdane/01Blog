package com.zone.blog.dto.response;

import java.util.UUID;

public record FollowRequiredResponse(
        UUID author,
        String name
) {}