package com.zone.blog.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateEmailRequest {

    @NotBlank(message = "email required")
    @Size(min = 8, max = 24, message = "Email must be between 8 and 24 characters")
    @Email(message = "Invalid email format")
    private String newEmail;
}
