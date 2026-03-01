package com.zone.blog.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

import com.zone.blog.model.Status;
import com.zone.blog.model.Type;

import lombok.Data;

@Data
public class NotificationDTO {
    private Long id;
    private UserDTO actor;
    private Type type;
    private UUID referenceId;
    private Status status;
    private LocalDateTime createdAt;
}