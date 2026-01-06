package com.zone.blog.dto;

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

    @NotBlank(message = "username required") @Size(min = 5, max = 10) @Pattern(regexp = "^[a-zA-Z0-9\\-]+$", message = "Invalid username format") private String username;
    @NotBlank(message = "email required") @Email(message = "invalid email format") private String email;
    @NotBlank(message = "firstname required") @Size(min = 3, max = 15) @Pattern(regexp = "^[a-zA-Z0-9\\-]+$", message = "Invalid username format") private String firstname;
    @NotBlank(message = "lastname required") @Size(min = 3, max = 15) @Pattern(regexp = "^[a-zA-Z0-9\\-]+$", message = "Invalid username format") private String lastname;
    @NotBlank(message = "password required") @Size(min = 8, max= 24) private String password;
    @NotBlank(message = "confirmation password required") @Size(min = 8, max= 24) private String confirmationPassword;
    private MultipartFile profileImage;
    
    @AssertTrue(message = "passwords do not match")
    public boolean isPasswordMatching() {
        System.err.println("Checking password match: " + password + " == " + confirmationPassword);
        return password != null && password.equals(confirmationPassword);
    }
}
