package com.zone.blog.service;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.zone.blog.dto.request.LoginRequest;
import com.zone.blog.dto.request.RegisterRequest;
import com.zone.blog.dto.request.UpdateUserInfoRequest;
import com.zone.blog.model.Role;
import com.zone.blog.model.Status;
import com.zone.blog.model.User;
import com.zone.blog.repository.UserRepository;

@Service
public class UserService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    public final SeedDatabase seedDatabase;
    private final FileStorageService fileStorageService;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder,
            SeedDatabase seedDatabase, FileStorageService fileStorageService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedDatabase = seedDatabase;
        this.fileStorageService = fileStorageService;
    }

    @Transactional(rollbackFor = Exception.class)
    public String registerUser(RegisterRequest user) {
        if (userRepository.count() == 0 || !userRepository.existsByUsername("admin")) {
            seedDatabase.seedAdmin();
        }

        if (userRepository.existsByUsername(user.getUsername().toLowerCase())) {
            throw new IllegalArgumentException("Username already exists");
        }

        if (userRepository.existsByEmail(user.getEmail().toLowerCase())) {
            throw new IllegalArgumentException("Email already exists");
        }

        String pathAvatar = "avatars/";
        String pathCover = "covers/";
        String avatar = null;
        String cover = null;

        if (user.getAvatar() != null && !user.getAvatar().isEmpty()) {
            avatar = fileStorageService.storeFile(user.getAvatar(), "avatar");
        }

        if (user.getCover() != null && !user.getCover().isEmpty()) {
            cover = fileStorageService.storeFile(user.getCover(), "cover");
        }

        User userModel = new User();
        userModel.setUsername(user.getUsername().toLowerCase());
        userModel.setEmail(user.getEmail().toLowerCase());
        userModel.setPassword(passwordEncoder.encode(user.getPassword()));
        userModel.setFirstname(user.getFirstname());
        userModel.setLastname(user.getLastname());
        userModel.setAvatar(pathAvatar + (avatar != null ? avatar : "default-avatar.png"));
        userModel.setCover(pathCover + (cover != null ? cover : "default-cover.png"));
        userModel.setRole(Role.USER);
        userModel.setBio(user.getBio());
        userModel.setCreatedAt(LocalDateTime.now());

        userRepository.save(userModel);
        return "OK";
    }

    @Transactional(rollbackFor = Exception.class)
    public String loginUser(LoginRequest user) {
        if (!userRepository.existsByUsername(user.getIdentifier().toLowerCase())
            && !userRepository.existsByEmail(user.getIdentifier().toLowerCase())) {
            throw new com.zone.blog.exception.ResourceNotFoundException("USER_NOT_FOUND", "Email or Username does not exist");
        }

        User currentUser = userRepository.findByUsernameOrEmail(user.getIdentifier().toLowerCase(), user.getIdentifier().toLowerCase())
            .orElseThrow(() -> new com.zone.blog.exception.ResourceNotFoundException("USER_NOT_FOUND", "User not found"));

        if (!passwordEncoder.matches(user.getPassword(),
            currentUser.getPassword())) {
            throw new com.zone.blog.exception.UnauthorizedException("INVALID_CREDENTIALS", "Invalid password");
        }

        currentUser.setStatus(Status.ACTIVE);
        userRepository.save(currentUser);
        return "login successful";
    }

    @Cacheable(value = "users", key = "#id")
    @Transactional(readOnly = true)
    public User getUserById(UUID id) {
        return userRepository.getUserById(id);
    }

    @Cacheable(value = "users", key = "#username")
    @Transactional(readOnly = true)
    public User getUserByUsername(String username) {
        return userRepository.getUserByUsername(username);
    }

    @CacheEvict(value = "users", allEntries = true)
    @Transactional(rollbackFor = Exception.class)
    public User updateUserInfo(User existingUser, UpdateUserInfoRequest updatedUser) {

        String pathAvatar = "avatars/";
        String pathCover = "covers/";
        String avatar = null;
        String cover = null;

        if (updatedUser.getAvatar() != null && !updatedUser.getAvatar().isEmpty()) {
            avatar = fileStorageService.storeFile(updatedUser.getAvatar(), "avatar");
        }

        if (updatedUser.getCover() != null && !updatedUser.getCover().isEmpty()) {
            cover = fileStorageService.storeFile(updatedUser.getCover(), "cover");
        }

        if (avatar != null) {
            existingUser.setAvatar(pathAvatar + avatar);
        }

        if (cover != null) {
            existingUser.setCover(pathCover + cover);
        }

        existingUser.setFirstname(updatedUser.getFirstname());
        existingUser.setLastname(updatedUser.getLastname());
        existingUser.setUsername(updatedUser.getUsername());
        existingUser.setBio(updatedUser.getBio());
        userRepository.save(existingUser);
        return existingUser;
    }

    @CacheEvict(value = "users", allEntries = true)
    @Transactional(rollbackFor = Exception.class)
    public User updateUserEmail(User existingUser, String newEmail) {
        if (userRepository.existsByEmail(newEmail)) {
            throw new IllegalArgumentException("Email already exists");
        }

        existingUser.setEmail(newEmail);
        userRepository.save(existingUser);
        return existingUser;
    }

    @CacheEvict(value = "users", allEntries = true)
    @Transactional(rollbackFor = Exception.class)
    public String updateUserPassword(User existingUser, String newPassword) {
        existingUser.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(existingUser);
        return "OK";
    }

    @CacheEvict(value = "users", allEntries = true)
    @Transactional(rollbackFor = Exception.class)
    public String deleteUser(User existingUser) {
        existingUser.setStatus(Status.DELETED);
        userRepository.save(existingUser);
        return "OK";
    }
}