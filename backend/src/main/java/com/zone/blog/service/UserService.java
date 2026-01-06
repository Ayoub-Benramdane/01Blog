package com.zone.blog.service;

import java.time.LocalDateTime;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.zone.blog.dto.LoginRequest;
import com.zone.blog.dto.RegisterRequest;
import com.zone.blog.model.Role;
import com.zone.blog.model.User;
import com.zone.blog.repository.UserRepository;

@Service
public class UserService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public String registerUser(RegisterRequest user) {

        if (userRepository.existsByUsername(user.getUsername())) {
            throw new IllegalArgumentException("Username already exists");
        }

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        User userModel = new User();
        userModel.setUsername(user.getUsername());
        userModel.setEmail(user.getEmail());
        userModel.setPassword(passwordEncoder.encode(user.getPassword()));
        userModel.setFirstname(user.getFirstname());
        userModel.setLastname(user.getLastname());
        userModel.setProfileImage("default.png");
        userModel.setRole(Role.USER);
        userModel.setCreatedAt(LocalDateTime.now());

        userRepository.save(userModel);
        return "OK";
    }

    public String loginUser(LoginRequest user) {

        if (!userRepository.existsByUsername(user.getUsername()) && !userRepository.existsByEmail(user.getUsername())) {
            throw new IllegalArgumentException("Email or Username does not exist");
        }
        
        return "OK";
    }
}
