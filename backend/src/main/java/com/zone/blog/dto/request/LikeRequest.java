package com.zone.blog.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LikeRequest {
    @NotBlank(message = "Post ID is required") private String postId;
    @NotBlank(message = "User ID is required") private String userId;
}
