package com.zone.blog.dto.response;

import java.util.UUID;

public record AuthorDTO(
        UUID id,
        String username,
        String firstname,
        String lastname,
        String avatar) {

}
