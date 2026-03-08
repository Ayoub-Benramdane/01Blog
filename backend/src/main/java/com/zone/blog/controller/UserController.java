package com.zone.blog.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.zone.blog.config.CustomUserDetails;
import com.zone.blog.config.CustomUserDetailsService;
import com.zone.blog.config.JwtService;
import com.zone.blog.dto.request.ReportRequest;
import com.zone.blog.dto.request.UpdateEmailRequest;
import com.zone.blog.dto.request.UpdatePasswordRequest;
import com.zone.blog.dto.request.UpdateUserInfoRequest;
import com.zone.blog.dto.response.FeedPageResponse;
import com.zone.blog.dto.response.UpdateUserInfoResponse;
import com.zone.blog.dto.response.UserDTO;
import com.zone.blog.exception.FollowRequiredException;
import com.zone.blog.exception.ForbiddenException;
import com.zone.blog.exception.NotFoundException;
import com.zone.blog.exception.UnauthorizedException;
import com.zone.blog.helper.EntityToDto;
import com.zone.blog.model.User;
import com.zone.blog.service.FollowService;
import com.zone.blog.service.PostService;
import com.zone.blog.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/profile/")
public class UserController {

    private final UserService userService;

    private final CustomUserDetailsService customUserDetailsService;
    private final PostService postService;
    private final FollowService followService;
    private final EntityToDto entityToDto;
    private final JwtService jwtService;

    public UserController(PostService postService, EntityToDto entityToDto, JwtService jwtService,
            UserService userService, CustomUserDetailsService customUserDetailsService, FollowService followService) {
        this.postService = postService;
        this.entityToDto = entityToDto;
        this.jwtService = jwtService;
        this.userService = userService;
        this.followService = followService;
        this.customUserDetailsService = customUserDetailsService;
    }

    @GetMapping("/{username}")
    public ResponseEntity<UserDTO> getUserByUsername(
            @PathVariable String username,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        User user = userService.getUserByUsername(username);
        boolean isFollowing = followService.isFollowing(userDetails.getUserId(), user.getId());
        int followersCount = followService.countFollowers(user.getId());
        int followingCount = followService.countFollowing(user.getId());
        return ResponseEntity
                .ok(entityToDto.convertToUserDTO(userDetails, user, isFollowing, followersCount, followingCount));
    }

    @GetMapping("/{username}/followers")
    public ResponseEntity<List<UserDTO>> getUserFollowers(
            @PathVariable String username,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        User user = userService.getUserByUsername(username);
        List<User> followers = followService.getFollowers(user.getId());
        return ResponseEntity.ok(followers.stream()
                .map(u -> entityToDto.convertToUserDTO(userDetails, u, false, 0, 0))
                .toList());
    }

    @GetMapping("/{username}/following")
    public ResponseEntity<List<UserDTO>> getUserFollowing(
            @PathVariable String username,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        User user = userService.getUserByUsername(username);

        List<User> following = followService.getFollowing(user.getId());
        return ResponseEntity.ok(following.stream()
                .map(u -> entityToDto.convertToUserDTO(userDetails, u, false, 0, 0))
                .toList());
    }

    @GetMapping("users/search")
    public ResponseEntity<List<UserDTO>> searchUsers(
            @RequestParam String q,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }
        List<User> users = userService.searchUsers(q);
        return ResponseEntity.ok(users.stream()
                .map(u -> entityToDto.convertToUserDTO(userDetails, u, false, 0, 0))
                .toList()); 
    }

    @PutMapping("update-info")
    public ResponseEntity<UpdateUserInfoResponse> updateUser(
            @Valid @ModelAttribute UpdateUserInfoRequest updatedUser,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        User existingUser = userService.getUserById(updatedUser.getId());

        userService.updateUserInfo(existingUser, updatedUser);
        UserDetails newUserDetails = customUserDetailsService.loadUserByUsername(updatedUser.getUsername());
        int followersCount = followService.countFollowers(updatedUser.getId());
        int followingCount = followService.countFollowing(updatedUser.getId());
        return ResponseEntity.ok(new UpdateUserInfoResponse(
                entityToDto.convertToUserDTO(userDetails, existingUser, false, followersCount, followingCount),
                jwtService.generateToken(newUserDetails), null));
    }

    @PutMapping("update-email")
    public ResponseEntity<UpdateUserInfoResponse> updateEmail(
            @Valid @RequestBody UpdateEmailRequest newEmail,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        User existingUser = userService.getUserById(userDetails.getUserId());

        userService.updateUserEmail(existingUser, newEmail.getNewEmail());

        int followersCount = followService.countFollowers(existingUser.getId());
        int followingCount = followService.countFollowing(existingUser.getId());
        return ResponseEntity
                .ok(new UpdateUserInfoResponse(
                        entityToDto.convertToUserDTO(userDetails, existingUser, false, followersCount, followingCount),
                        null, null));
    }

    @PutMapping("update-password")
    public ResponseEntity<String> updatePassword(
            @Valid @RequestBody UpdatePasswordRequest newPassword,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }
        User existingUser = userService.getUserById(userDetails.getUserId());

        userService.updateUserPassword(existingUser, newPassword.getNewPassword());
        return ResponseEntity.ok("Password updated successfully");
    }

    @GetMapping("posts")
    public ResponseEntity<FeedPageResponse> getPostByUserId(
            @RequestParam(required = false) UUID userId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) LocalDateTime lastCreatedAt,
            @RequestParam(defaultValue = "10") int size) {

        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        User user = userService.getUserById(userId);
        if (!userId.equals(userDetails.getUserId())
                && !followService.isFollowing(userDetails.getUserId(), userId)) {
            throw new FollowRequiredException(user.getId(), user.getUsername());
        }
        return ResponseEntity.ok(postService.getPostsByAuthorId(userId, userDetails, lastCreatedAt, size));
    }

    @GetMapping("likes")
    public ResponseEntity<FeedPageResponse> getLikedPostsByUserId(
            @RequestParam(required = false) UUID userId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) LocalDateTime lastCreatedAt,
            @RequestParam(defaultValue = "10") int size) {

        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        User user = userService.getUserById(userId);
        if (user == null) {
            throw new NotFoundException("User not found");
        } else if (!userId.equals(userDetails.getUserId())) {
            throw new ForbiddenException("Forbidden");
        }
        return ResponseEntity.ok(postService.getLikedPostsByUserId(userDetails.getUserId(), lastCreatedAt, size));
    }

    @GetMapping("bookmarks")
    public ResponseEntity<FeedPageResponse> getBookmarkedPostsByUserId(
            @RequestParam(required = false) UUID userId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) LocalDateTime lastCreatedAt,
            @RequestParam(defaultValue = "10") int size) {

        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        User user = userService.getUserById(userId);
        if (user == null) {
            throw new NotFoundException("User not found");
        } else if (!userId.equals(userDetails.getUserId())) {
            throw new ForbiddenException("Forbidden");
        }
        return ResponseEntity.ok(postService.getBookmarkedPostsByUserId(userDetails.getUserId(), lastCreatedAt, size));
    }

    @PostMapping("follow/{id}")
    public ResponseEntity<UserDTO> followUser(
            @PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        User userToFollow = userService.getUserById(id);
        if (userToFollow == null) {
            throw new NotFoundException("User not found");
        }

        followService.followUser(userService.getUserById(userDetails.getUserId()), userToFollow);
        boolean isFollowing = followService.isFollowing(userDetails.getUserId(), id);
        int followersCount = followService.countFollowers(id);
        int followingCount = followService.countFollowing(id);
        return ResponseEntity.ok(entityToDto.convertToUserDTO(userDetails, userService.getUserById(id), isFollowing,
                followersCount, followingCount));
    }

    @PostMapping("unfollow/{id}")
    public ResponseEntity<UserDTO> unfollowUser(
            @PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        User userToUnfollow = userService.getUserById(id);
        if (userToUnfollow == null) {
            throw new NotFoundException("User not found");
        }

        followService.unfollowUser(userService.getUserById(userDetails.getUserId()), userToUnfollow);
        boolean isFollowing = followService.isFollowing(userDetails.getUserId(), id);
        int followersCount = followService.countFollowers(id);
        int followingCount = followService.countFollowing(id);
        return ResponseEntity.ok(entityToDto.convertToUserDTO(userDetails, userService.getUserById(id), isFollowing,
                followersCount, followingCount));
    }

    @PutMapping("delete")
    public ResponseEntity<String> deleteAccount(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        User existingUser = userService.getUserById(userDetails.getUserId());
        if (existingUser == null) {
            throw new NotFoundException("User not found");
        }

        postService.deletePostsByAuthorId(existingUser.getId());
        userService.deleteUser(existingUser);
        return ResponseEntity.ok("Account deleted successfully");
    }

    @PostMapping("report")
    public ResponseEntity<String> reportUser(
            @Valid @RequestBody ReportRequest reportRequest,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Unauthorized");
        }

        return ResponseEntity.ok(
                userService.reportUser(reportRequest.getUserId(), reportRequest.getReason(), userDetails.getUserId()));
    }
}