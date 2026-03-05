package com.zone.blog.dto.response;

import java.util.UUID;

import com.zone.blog.model.Role;
import com.zone.blog.model.Status;

public record AuthorDTO(
                UUID id,
                String username,
                String firstname,
                String lastname,
                String avatar,
                Role role,
                Status status) {
}
