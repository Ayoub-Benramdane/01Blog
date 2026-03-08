package com.zone.blog.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.zone.blog.config.CustomUserDetails;
import com.zone.blog.dto.response.AuthorDTO;
import com.zone.blog.dto.response.FeedResponse;
import com.zone.blog.dto.response.UserDTO;
import com.zone.blog.dto.response.admin.AdminDashboardReportResponse;
import com.zone.blog.dto.response.admin.AdminDashboardStatsResponse;
import com.zone.blog.exception.BadRequestException;
import com.zone.blog.exception.ForbiddenException;
import com.zone.blog.exception.NotFoundException;
import com.zone.blog.exception.UnauthorizedException;
import com.zone.blog.helper.EntityToDto;
import com.zone.blog.model.Post;
import com.zone.blog.model.Report;
import com.zone.blog.model.Role;
import com.zone.blog.model.Status;
import com.zone.blog.model.User;
import com.zone.blog.repository.CommentRepository;
import com.zone.blog.repository.FollowRepository;
import com.zone.blog.repository.LikeRepository;
import com.zone.blog.repository.PostRepository;
import com.zone.blog.repository.ReportRepository;
import com.zone.blog.repository.UserRepository;

@Service
public class AdminService {

    private final EntityToDto entityToDto;

    private final PostService postService;
    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final FollowRepository followRepository;
    private final ReportRepository reportRepository;
    private final LikeRepository likeRepository;
    private final CommentRepository commentRepository;

    public AdminService(UserRepository userRepository, PostRepository postRepository, PostService postService, 
            ReportRepository reportRepository, LikeRepository likeRepository,
            CommentRepository commentRepository, FollowRepository followRepository, EntityToDto entityToDto) {
        this.userRepository = userRepository;
        this.postRepository = postRepository;
        this.postService = postService;
        this.reportRepository = reportRepository;
        this.likeRepository = likeRepository;
        this.followRepository = followRepository;
        this.commentRepository = commentRepository;
        this.entityToDto = entityToDto;
    }

    @Transactional(readOnly = true)
    public AdminDashboardStatsResponse getStats() {
        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LocalDateTime dayStart = LocalDate.now().atStartOfDay();

        long totalUsers = userRepository.countByRole(Role.USER);
        long newUsers = userRepository.countByRoleAndCreatedAtGreaterThanEqualAndStatusNot(Role.USER, monthStart,
                Status.DELETED);
        long totalPosts = postRepository.countByStatusNot(Status.HIDDEN);
        long newPosts = postRepository.countByCreatedAtGreaterThanEqualAndStatusNot(dayStart, Status.HIDDEN);
        long pendingReports = reportRepository.countByStatus(Status.PENDING);
        long bannedUsers = userRepository.countByRoleAndStatus(Role.USER, Status.BANNED);

        double bannedUsersPercent = totalUsers == 0 ? 0
                : Math.round((bannedUsers * 10000.0) / totalUsers) / 100.0;

        long deletedUsers = userRepository.countByRoleAndStatus(Role.USER, Status.DELETED);
        double deletedUsersPercent = totalUsers == 0 ? 0
                : Math.round((deletedUsers * 10000.0) / totalUsers) / 100.0;

        return new AdminDashboardStatsResponse(totalUsers, newUsers, totalPosts, newPosts, pendingReports, bannedUsers,
                bannedUsersPercent, deletedUsers, deletedUsersPercent);
    }

    @Transactional(readOnly = true)
    public List<UserDTO> getUsers(String status, String search, CustomUserDetails userDetails) {
        Status requestedStatus = parseStatusOrNull(status);
        String query = normalize(search);

        return userRepository.findByRoleOrderByCreatedAtDesc(Role.USER)
                .stream()
                .filter(user -> requestedStatus == null || user.getStatus() == requestedStatus)
                .filter(user -> query == null || matchesUserQuery(user, query))
                .map(user -> entityToDto.convertToUserDTO(userDetails, user, false, 0, 0))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FeedResponse> getPosts(String search) {
        String query = normalize(search);

        return postRepository.findByOrderByCreatedAtDesc()
                .stream()
                .filter(post -> query == null || matchesPostQuery(post, query))
                .map(post -> new FeedResponse(
                        post.getId(),
                        post.getTitle(),
                        post.getContent(),
                        null,
                        null,
                        new AuthorDTO(
                                post.getAuthor().getId(),
                                post.getAuthor().getUsername(),
                                post.getAuthor().getFirstname(),
                                post.getAuthor().getLastname(),
                                post.getAuthor().getAvatar(),
                                post.getAuthor().getRole(),
                                post.getAuthor().getStatus()),
                        post.getCreatedAt(),
                        false,
                        false,
                        false,
                        post.getStatus(),
                        likeRepository.countByPostId(post.getId()),
                        commentRepository.countByPostId(post.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminDashboardReportResponse> getReports(String status) {
        Status requestedStatus = parseStatusOrNull(status);

        List<Report> reports = requestedStatus == null
                ? reportRepository.findAllByOrderByCreatedAtDesc()
                : reportRepository.findByStatusOrderByCreatedAtDesc(requestedStatus);

        return reports.stream()
                .map(report -> new AdminDashboardReportResponse(
                        report.getId(),
                        new AuthorDTO(
                                report.getReporter().getId(),
                                report.getReporter().getUsername(),
                                report.getReporter().getFirstname(),
                                report.getReporter().getLastname(),
                                report.getReporter().getAvatar(),
                                report.getReporter().getRole(),
                                report.getReporter().getStatus()),
                        new AuthorDTO(
                                report.getPost().getAuthor().getId(),
                                report.getPost().getAuthor().getUsername(),
                                report.getPost().getAuthor().getFirstname(),
                                report.getPost().getAuthor().getLastname(),
                                report.getPost().getAuthor().getAvatar(),
                                report.getPost().getAuthor().getRole(),
                                report.getPost().getAuthor().getStatus()),
                        report.getReason(),
                        report.getStatus(),
                        report.getCreatedAt(),
                        report.getPost().getId()))
                .toList();
    }

    @Transactional(rollbackFor = Exception.class)
    public void banUser(UUID userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        if (user.getRole() == Role.ADMIN) {
            throw new BadRequestException("Admin users cannot be banned");
        }
        user.setStatus(Status.BANNED);
        userRepository.save(user);
        followRepository.deleteByFollowedId(userId);
        followRepository.deleteByFollowerId(userId);
        postRepository.deletePostsByAuthorId(userId, Status.HIDDEN);
    }

    @Transactional(rollbackFor = Exception.class)
    public void unbanUser(UUID userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        if (user.getRole() == Role.ADMIN) {
            throw new BadRequestException("Admin users cannot be unbanned");
        }
        user.setStatus(Status.ACTIVE);
        userRepository.save(user);
    }

    @Transactional(rollbackFor = Exception.class)
    public void deleteUser(UUID userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        if (user.getRole() == Role.ADMIN) {
            throw new BadRequestException("Admin users cannot be deleted");
        }
        user.setStatus(Status.DELETED);
        userRepository.save(user);
        followRepository.deleteByFollowedId(userId);
        followRepository.deleteByFollowerId(userId);
        postRepository.deletePostsByAuthorId(userId, Status.HIDDEN);
    }

    @CacheEvict(value = "posts", key = "#postId")
    @Transactional(rollbackFor = Exception.class)
    public String hidePost(UUID postId, CustomUserDetails userDetails) {

        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }
        if (!userDetails.getRole().equals("ROLE_ADMIN")) {
            throw new ForbiddenException("You are not authorized to hide this post");
        }

        Post post = postService.findPostById(postId);
        if (post.getStatus() == Status.HIDDEN) {
            post.setStatus(Status.ACTIVE);
            postRepository.save(post);
             return "Post unhidden successfully";
        }
        post.setStatus(Status.HIDDEN);
        postRepository.save(post);

        return "Post hidden successfully";
    }

    @Transactional(rollbackFor = Exception.class)
    public void deletePost(UUID postId) {
        Post post = postRepository.findById(postId).orElseThrow(() -> new NotFoundException("Post not found"));
        postRepository.delete(post);
    }

    @Transactional(rollbackFor = Exception.class)
    public void resolveReport(Long reportId) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new NotFoundException("Report not found"));
        report.setStatus(Status.RESOLVED);
        reportRepository.save(report);
    }

    private Status parseStatusOrNull(String status) {
        String normalized = normalize(status);
        if (normalized == null || "all".equals(normalized)) {
            return null;
        }
        try {
            return Status.valueOf(normalized.toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Invalid status filter");
        }
    }

    private String normalize(String value) {
        if (value == null) {
            return null;
        }
        String normalized = value.trim().toLowerCase(Locale.ROOT);
        return normalized.isEmpty() ? null : normalized;
    }

    private boolean matchesUserQuery(User user, String query) {
        return contains(user.getUsername(), query)
                || contains(user.getEmail(), query)
                || contains(user.getFirstname(), query)
                || contains(user.getLastname(), query);
    }

    private boolean matchesPostQuery(Post post, String query) {
        return contains(post.getTitle(), query)
                || contains(post.getContent(), query)
                || contains(post.getAuthor().getUsername(), query);
    }

    private boolean contains(String value, String query) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(query);
    }
}
