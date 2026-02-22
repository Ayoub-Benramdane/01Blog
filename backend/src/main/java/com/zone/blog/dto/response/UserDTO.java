package com.zone.blog.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

import com.zone.blog.model.Role;
import com.zone.blog.model.Status;

import lombok.Data;

@Data
public class UserDTO {
    private UUID id;
    private String username;
    private String email;
    private String firstname;
    private String lastname;
    private String avatar;
    private String cover;
    private Role role;
    private String bio;
    private Status status;
    private LocalDateTime createdAt;
    private int followersCount;
    private int followingCount;
    private int notificationsCount;
    private int postsCount;
    private boolean isMe;
    private boolean isFollowing;
}