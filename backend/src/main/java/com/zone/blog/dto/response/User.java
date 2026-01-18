package com.zone.blog.dto.response;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class User {
    private UUID id;
    private String username;
    private String email;
    private String firstname;
    private String lastname;
    private String avatar;
    private String cover;
    private String role;
    private String status;
    private LocalDateTime createdAt;
    private int followersCount;
    private int followingCount;
    private int commentsCount;
    private int likesCount;
    private int notificationsCount;
    private int postsCount;
    private boolean isFollowing;
    private boolean isFollowedBy;
}