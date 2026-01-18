package com.zone.blog.service;

import java.time.LocalDateTime;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.zone.blog.model.Role;
import com.zone.blog.model.Status;
import com.zone.blog.model.User;
import com.zone.blog.repository.UserRepository;

@Service
public class SeedDatabase {
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;

    public SeedDatabase(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public void seedAdmin() {
        User admin = new User();
        admin.setUsername("admin");
        admin.setEmail("admin@gmail.com");
        admin.setPassword(passwordEncoder.encode("Admin@123"));
        admin.setFirstname("Admin");
        admin.setLastname("User");
        admin.setAvatar("./../../../avatars/admin-avatar.png");
        admin.setCover("./../../../covers/admin-cover.png");
        admin.setRole(Role.ADMIN);
        admin.setStatus(Status.ACTIVE);
        admin.setCreatedAt(LocalDateTime.now());
        userRepository.save(admin);
    }
}
