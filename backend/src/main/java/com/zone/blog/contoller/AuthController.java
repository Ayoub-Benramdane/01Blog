package com.zone.blog.contoller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.zone.blog.dto.LoginRequest;
import com.zone.blog.dto.LoginResponse;
import com.zone.blog.dto.RegisterRequest;
import com.zone.blog.dto.RegisterResponse;
import com.zone.blog.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth/")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(
            @Valid @ModelAttribute RegisterRequest userRequest
    ) {
        userService.registerUser(userRequest);

        return ResponseEntity.ok(new RegisterResponse("register succesfully", null));
    }
    
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @ModelAttribute LoginRequest userRequest
    ) {
    userService.loginUser(userRequest);

        return ResponseEntity.ok(new LoginResponse("register succesfully", "null"));
    }
}
