package com.zone.blog.dto.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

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
        int likesCount,
        int commentsCount) {
}
