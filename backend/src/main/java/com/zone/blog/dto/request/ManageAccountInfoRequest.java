package com.zone.blog.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ManageAccountInfoRequest {
    @NotBlank(message = "email required") @Email(message = "invalid email format") private String email;
    @NotBlank(message = "password required") @Size(min = 8, max= 24, message="password must be between 8 and 24 characters") private String password;
    @NotBlank(message = "confirmation password required") @Size(min = 8, max= 24) private String confirmationPassword;
    
    @AssertTrue(message = "passwords do not match")
    public boolean isPasswordMatching() {
        return password != null && password.equals(confirmationPassword);
    }
}
