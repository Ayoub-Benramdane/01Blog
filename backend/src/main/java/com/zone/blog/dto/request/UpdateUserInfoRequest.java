package com.zone.blog.dto.request;

import java.util.UUID;

import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateUserInfoRequest {
    @NotNull(message = "id required") private UUID id;
    @NotBlank(message = "username required") @Size(min = 3, max = 10, message="username must be between 3 and 10 characters") @Pattern(regexp = "^[a-zA-Z0-9_]+$", message = "Invalid username format") private String username;
    @NotBlank(message = "firstname required") @Size(min = 3, max = 15, message="firstname must be between 3 and 15 characters") @Pattern(regexp = "^[a-zA-Z\\s\\-']+$", message = "Invalid firstname format") private String firstname;
    @NotBlank(message = "lastname required") @Size(min = 3, max = 15, message="lastname must be between 3 and 15 characters") @Pattern(regexp = "^[a-zA-Z\\s\\-']+$", message = "Invalid lastname format") private String lastname;
    @Size(max = 160, message = "bio must be at most 160 characters") private String bio;
    private MultipartFile avatar;
    private MultipartFile cover;
}