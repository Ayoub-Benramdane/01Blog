package com.zone.blog.dto.request;

import java.util.UUID;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CommentRequest {
    @NotNull(message = "Author ID is required") private UUID authorId;
    @NotNull(message = "Post ID is required") private UUID postId;
    @NotBlank(message = "Comment content is required") @Size(max = 500, message = "Comment content must be at most 500 characters") private String content;
}
