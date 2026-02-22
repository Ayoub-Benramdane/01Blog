package com.zone.blog.dto.response;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class CommentDTO {
    private Long id;
    private String content;
    private UserDTO author;
    private LocalDateTime createdAt;
}