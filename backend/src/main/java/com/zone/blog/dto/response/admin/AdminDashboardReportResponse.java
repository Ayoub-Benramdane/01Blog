package com.zone.blog.dto.response.admin;

import java.time.LocalDateTime;
import java.util.UUID;

import com.zone.blog.dto.response.AuthorDTO;
import com.zone.blog.model.Status;

public record AdminDashboardReportResponse(
        Long id,
        AuthorDTO reporter,
        AuthorDTO reportedUser,
        String reason,
        Status status,
        LocalDateTime createdAt,
        UUID postId) {
}
