package com.zone.blog.dto.request;

import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {

    @NotBlank(message = "username required")
    @Size(min = 3, max = 10, message = "username must be between 3 and 10 characters")
    @Pattern(regexp = "^[a-zA-Z0-9_]+$", message = "Invalid username format")
    private String username;

    @NotBlank(message = "email required")
    @Email(message = "invalid email format")
    private String email;

    @NotBlank(message = "firstname required")
    @Size(min = 3, max = 15, message = "firstname must be between 3 and 15 characters")
    @Pattern(regexp = "^[a-zA-Z\\s\\-']+$", message = "Invalid firstname format")
    private String firstname;

    @NotBlank(message = "lastname required")
    @Size(min = 3, max = 15, message = "lastname must be between 3 and 15 characters")
    @Pattern(regexp = "^[a-zA-Z\\s\\-']+$", message = "Invalid lastname format")
    private String lastname;

    @NotBlank(message = "password required")
    @Size(min = 8, max = 24, message = "password must be between 8 and 24 characters")
    @Pattern(regexp = "^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#{}?!$%^&+=]).*$", 
             message = "Password must contain uppercase, lowercase, number, and special character")
    private String password;
    
    @NotBlank(message = "confirmation password required")
    @Size(min = 8, max = 24)
    private String confirmationPassword;

    @Size(max = 160, message = "bio must be at most 160 characters")
    private String bio;

    private MultipartFile avatar;

    private MultipartFile cover;

    @AssertTrue(message = "passwords do not match")
    public boolean isPasswordMatching() {
        return password != null && password.equals(confirmationPassword);
    }
}
