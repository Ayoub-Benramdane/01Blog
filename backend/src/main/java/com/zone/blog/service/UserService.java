package com.zone.blog.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.zone.blog.dto.request.LoginRequest;
import com.zone.blog.dto.request.RegisterRequest;
import com.zone.blog.dto.request.UpdateUserInfoRequest;
import com.zone.blog.exception.BadRequestException;
import com.zone.blog.exception.NotFoundException;
import com.zone.blog.exception.UnauthorizedException;
import com.zone.blog.model.Report;
import com.zone.blog.model.Role;
import com.zone.blog.model.Status;
import com.zone.blog.model.Type;
import com.zone.blog.model.User;
import com.zone.blog.repository.ReportRepository;
import com.zone.blog.repository.UserRepository;

@Service
public class UserService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    public final SeedDatabase seedDatabase;
    private final FileStorageService fileStorageService;
    private final ReportRepository reportRepository;
    private final NotificationService notificationService;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder,
            SeedDatabase seedDatabase, FileStorageService fileStorageService,
            ReportRepository reportRepository, NotificationService notificationService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedDatabase = seedDatabase;
        this.fileStorageService = fileStorageService;
        this.reportRepository = reportRepository;
        this.notificationService = notificationService;
    }

    @Transactional(rollbackFor = Exception.class)
    public void registerUser(RegisterRequest user) {
        if (userRepository.count() == 0 || !userRepository.existsByUsername("admin")) {
            seedDatabase.seedAdmin();
        }

        if (userRepository.existsByUsername(user.getUsername().toLowerCase())) {
            throw new BadRequestException("Username already exists");
        }

        if (userRepository.existsByEmail(user.getEmail().toLowerCase())) {
            throw new BadRequestException("Email already exists");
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
    }

    @Transactional(rollbackFor = Exception.class)
    public void loginUser(LoginRequest user) {
        if (!userRepository.existsByUsername(user.getIdentifier().toLowerCase())
                && !userRepository.existsByEmail(user.getIdentifier().toLowerCase())) {
            throw new NotFoundException("Email or Username does not exist");
        }
        User currentUser = userRepository
                .findByUsernameOrEmail(user.getIdentifier().toLowerCase(), user.getIdentifier().toLowerCase())
                .orElseThrow(() -> new NotFoundException("User not found"));
        if (!passwordEncoder.matches(user.getPassword(),
                currentUser.getPassword())) {
            throw new UnauthorizedException("Invalid password");
        } else if (currentUser.getStatus() == Status.BANNED) {
            throw new UnauthorizedException("Your account is blocked");
        } else if (currentUser.getStatus() == Status.DELETED) {
            throw new UnauthorizedException("Your account is deleted");
        }

        currentUser.setStatus(Status.ACTIVE);
        userRepository.save(currentUser);
    }

    @Cacheable(value = "users", key = "#id")
    @Transactional(readOnly = true)
    public User getUserById(UUID id) {
        try {
            return userRepository.getUserById(id);
        } catch (Exception e) {
            throw new NotFoundException("User not found");
        }
    }

    @Cacheable(value = "users", key = "#username")
    @Transactional(readOnly = true)
    public User getUserByUsername(String username) {
        try {
            return userRepository.getUserByUsername(username);
        } catch (Exception e) {
            throw new NotFoundException("User not found");
        }
    }

    @Cacheable(value = "users", key = "#q")
    @Transactional(readOnly = true)
    public List<User> searchUsers(String q) {
        try {
            return userRepository.findByUsernameContainingIgnoreCase(q);
        } catch (Exception e) {
            throw new NotFoundException("Users not found");
        }
    }

    @CacheEvict(value = "users", allEntries = true)
    @Transactional(rollbackFor = Exception.class)
    public User updateUserInfo(User existingUser, UpdateUserInfoRequest updatedUser) {

        if (userRepository.existsByUsername(updatedUser.getUsername().toLowerCase())
                && !existingUser.getUsername().equalsIgnoreCase(updatedUser.getUsername())) {
            throw new BadRequestException("Username already taken");
        }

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
            throw new BadRequestException("Email already exists");
        }

        existingUser.setEmail(newEmail);
        userRepository.save(existingUser);
        return existingUser;
    }

    @CacheEvict(value = "users", allEntries = true)
    @Transactional(rollbackFor = Exception.class)
    public void updateUserPassword(User existingUser, String newPassword) {
        existingUser.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(existingUser);
    }

    @CacheEvict(value = "users", allEntries = true)
    @Transactional(rollbackFor = Exception.class)
    public void deleteUser(User existingUser) {
        existingUser.setStatus(Status.DELETED);
        userRepository.save(existingUser);
    }

    @Transactional(rollbackFor = Exception.class)
    public String reportUser(UUID reportedUserId, String reason, UUID reporterId) {
        User reportedUser = getUserById(reportedUserId);
        if (reportedUser == null) {
            throw new NotFoundException("User not found");
        }

        User reporter = getUserById(reporterId);
        if (reporter == null) {
            throw new UnauthorizedException("Reporter not found");
        }

        if (reportedUser.getId().equals(reporter.getId())) {
            throw new BadRequestException("You cannot report yourself");
        }

        Report existingReport = reportRepository.findByReportedUserAndReporter_Id(reportedUser, reporter.getId());
        if (existingReport != null) {
            throw new BadRequestException("You have already reported this user");
        }

        Report report = new Report();
        report.setReportedUser(reportedUser);
        report.setReporter(reporter);
        report.setReason(reason);
        reportRepository.save(report);

        User admin = userRepository.findUserByRole(Role.ADMIN);
        if (admin != null) {
            notificationService.notifyAdmin(admin, null, reporter, Type.USER_REPORTED);
        }

        return "User reported successfully";
    }
}