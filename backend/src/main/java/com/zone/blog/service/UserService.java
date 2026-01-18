package com.zone.blog.service;

import java.time.LocalDateTime;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.zone.blog.dto.request.LoginRequest;
import com.zone.blog.dto.request.RegisterRequest;
import com.zone.blog.dto.response.LoginResponse;
import com.zone.blog.model.Role;
import com.zone.blog.model.Status;
import com.zone.blog.model.User;
import com.zone.blog.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    public final SeedDatabase seedDatabase;
    private final FileStorageService fileStorageService;

    public String registerUser(RegisterRequest user) {
        if (userRepository.count() == 0 || !userRepository.existsByUsername("admin")) {
            seedDatabase.seedAdmin();
        }

        if (userRepository.existsByUsername(user.getUsername())) {
            throw new IllegalArgumentException("Username already exists");
        }

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        String pathAvatar = "./../../../avatars/";
        String pathCover = "./../../../covers/";
        String avatar = null;
        String cover = null;

        if (user.getAvatar() != null && !user.getAvatar().isEmpty()) {
            avatar = fileStorageService.storeFile(user.getAvatar(), "avatar");
        }

        if (user.getCover() != null && !user.getCover().isEmpty()) {
            cover = fileStorageService.storeFile(user.getCover(), "cover");
        }

        User userModel = new User();
        userModel.setUsername(user.getUsername());
        userModel.setEmail(user.getEmail());
        userModel.setPassword(passwordEncoder.encode(user.getPassword()));
        userModel.setFirstname(user.getFirstname());
        userModel.setLastname(user.getLastname());
        userModel.setAvatar(pathAvatar + (avatar != null ? avatar : "default-avatar.png"));
        userModel.setCover(pathCover + (cover != null ? cover : "default_cover.png"));
        userModel.setRole(Role.USER);
        userModel.setCreatedAt(LocalDateTime.now());

        userRepository.save(userModel);
        return "OK";
    }

    public ResponseEntity<LoginResponse> loginUser(LoginRequest user) {
        if (!userRepository.existsByUsername(user.getIdentifier())
                && !userRepository.existsByEmail(user.getIdentifier())) {
            throw new IllegalArgumentException("Email or Username does not exist");
        }

        User currentUser = userRepository.findByUsernameOrEmail(user.getIdentifier(), user.getIdentifier())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(user.getPassword(),
                currentUser.getPassword())) {
            throw new IllegalArgumentException("Invalid password");
        }
        
        currentUser.setStatus(Status.ACTIVE);
        userRepository.save(currentUser);

        return ResponseEntity.ok(new LoginResponse("login successful", currentUser.getUsername(), null, null));
    }
}
