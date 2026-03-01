package com.zone.blog.dto.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import com.zone.blog.model.Status;

public record FeedResponse(
        UUID id,
        String title,
        String content,
        List<MediaDTO> media,
        List<CategoryDTO> categories,
        AuthorDTO author,
        LocalDateTime createdAt,
        boolean isUpdated,
        boolean isLiked,
        boolean isBookmarked,
        Status status,
        int likesCount,
        int commentsCount) {
}
