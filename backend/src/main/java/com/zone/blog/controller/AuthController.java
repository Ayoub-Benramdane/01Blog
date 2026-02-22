package com.zone.blog.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.zone.blog.config.CustomUserDetails;
import com.zone.blog.config.CustomUserDetailsService;
import com.zone.blog.config.JwtService;
import com.zone.blog.dto.request.LoginRequest;
import com.zone.blog.dto.request.RegisterRequest;
import com.zone.blog.dto.response.LoginResponse;
import com.zone.blog.dto.response.RegisterResponse;
import com.zone.blog.helper.EntityToDto;
import com.zone.blog.model.User;
import com.zone.blog.service.UserService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/auth/")
public class AuthController {

    private final EntityToDto entityToDto;

    private final UserService userService;
    private final CustomUserDetailsService customUserDetailsService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(UserService userService, CustomUserDetailsService customUserDetailsService,
            PasswordEncoder passwordEncoder, JwtService jwtService, EntityToDto entityToDto) {
        this.userService = userService;
        this.customUserDetailsService = customUserDetailsService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.entityToDto = entityToDto;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@Valid @ModelAttribute RegisterRequest userRequest) {
        userService.registerUser(userRequest);
        return ResponseEntity.ok(new RegisterResponse("register successfully", null));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest userRequest) {
        userService.loginUser(userRequest);
        UserDetails userDetails = customUserDetailsService.loadUserByUsername(userRequest.getIdentifier());

        if (!passwordEncoder.matches(userRequest.getPassword(), userDetails.getPassword())) {
            throw new com.zone.blog.exception.UnauthorizedException("INVALID_CREDENTIALS", "Invalid password or credentials");
        }

        User user = userService.getUserById(((CustomUserDetails) userDetails).getUserId());
        String token = jwtService.generateToken(userDetails);
        CustomUserDetails customUserDetails = (CustomUserDetails) userDetails;
        return ResponseEntity.ok(new LoginResponse("login successful", entityToDto.convertToUserDTO(customUserDetails, user), token, null));
    }
}
