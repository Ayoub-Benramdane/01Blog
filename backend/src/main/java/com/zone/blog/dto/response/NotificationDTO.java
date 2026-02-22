package com.zone.blog.dto.response;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class NotificationDTO {
    private Long id;
    private UserDTO actor;
    private String type;
    private Long referenceId;
    private boolean isRead;
    private LocalDateTime createdAt;
}