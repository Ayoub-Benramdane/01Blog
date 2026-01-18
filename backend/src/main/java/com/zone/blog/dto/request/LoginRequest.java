package com.zone.blog.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LoginRequest {
    @NotBlank(message = "username required") @Size(min = 5, max= 50, message="username must be between 5 and 50 characters") private String identifier;
    @NotBlank(message = "password required") @Size(min = 8, max= 24, message="password must be between 8 and 24 characters") private String password;
}
