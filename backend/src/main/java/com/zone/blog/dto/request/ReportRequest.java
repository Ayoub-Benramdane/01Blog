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
public class ReportRequest {
    @NotNull(message = "Post ID is required") private UUID postId;
    @NotBlank(message = "Reason is required") @Size(max = 200, message = "Reason must be less than 200 characters") private String reason;
}
