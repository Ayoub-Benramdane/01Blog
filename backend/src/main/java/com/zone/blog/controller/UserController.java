package com.zone.blog.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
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
import com.zone.blog.dto.request.UpdateEmailRequest;
import com.zone.blog.dto.request.UpdatePasswordRequest;
import com.zone.blog.dto.request.UpdateUserInfoRequest;
import com.zone.blog.dto.response.FeedPageResponse;
import com.zone.blog.dto.response.UpdateUserInfoResponse;
import com.zone.blog.dto.response.UserDTO;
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
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByUsername(username);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        UserDTO userDTO = entityToDto.convertToUserDTO(userDetails, user);

        return ResponseEntity.ok(userDTO);
    }

    @GetMapping("/{username}/followers")
    public ResponseEntity<List<UserDTO>> getUserFollowers(
            @PathVariable String username,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByUsername(username);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        List<User> followers = followService.getFollowers(user.getId());

        return ResponseEntity.ok(followers.stream().map(u -> entityToDto.convertToUserDTO(userDetails, u)).toList());
    }

    @GetMapping("/{username}/following")
    public ResponseEntity<List<UserDTO>> getUserFollowing(
            @PathVariable String username,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByUsername(username);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        List<User> following = followService.getFollowing(user.getId());

        return ResponseEntity.ok(following.stream().map(u -> entityToDto.convertToUserDTO(userDetails, u)).toList());
    }

    @PutMapping("update-info")
    public UpdateUserInfoResponse updateUser(
            @Valid @ModelAttribute UpdateUserInfoRequest updatedUser,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        if (userDetails == null) {
            return new UpdateUserInfoResponse(null, null, "Unauthorized");
        }
        User existingUser = userService.getUserById(updatedUser.getId());

        if (existingUser == null) {
            return new UpdateUserInfoResponse(null, null, "User not found");
        }

        userService.updateUserInfo(existingUser, updatedUser);
        UserDetails newUserDetails = customUserDetailsService.loadUserByUsername(updatedUser.getUsername());

        return new UpdateUserInfoResponse(entityToDto.convertToUserDTO(userDetails, existingUser),
                jwtService.generateToken(newUserDetails), null);
    }

    @PutMapping("update-email")
    public ResponseEntity<UpdateUserInfoResponse> updateEmail(
            @Valid @RequestBody UpdateEmailRequest newEmail,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new UpdateUserInfoResponse(null, null, "Unauthorized"));
        }

        User existingUser = userService.getUserById(userDetails.getUserId());
        if (existingUser == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new UpdateUserInfoResponse(null, null, "User not found"));
        }

        userService.updateUserEmail(existingUser, newEmail.getNewEmail());
        return ResponseEntity
                .ok(new UpdateUserInfoResponse(entityToDto.convertToUserDTO(userDetails, existingUser), null, null));
    }

    @PutMapping("update-password")
    public ResponseEntity<String> updatePassword(
            @Valid @RequestBody UpdatePasswordRequest newPassword,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        User existingUser = userService.getUserById(userDetails.getUserId());
        if (existingUser == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        }
        userService.updateUserPassword(existingUser, newPassword.getNewPassword());
        return ResponseEntity.ok("Password updated successfully");
    }

    @GetMapping("posts")
    public ResponseEntity<FeedPageResponse> getPostByUserId(
            @RequestParam(required = false) UUID userId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) LocalDateTime lastCreatedAt,
            @RequestParam(defaultValue = "10") int size) {

        User user = userService.getUserById(userId);
        if (user == null) {
            System.out.println("User not found with ID: " + userId);
            return ResponseEntity.notFound().build();
        } else if (!userId.equals(userDetails.getUserId())
                && !followService.isFollowing(userDetails.getUserId(), userId)) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(postService.getPostsByAuthorId(userId, userDetails.getUserId(), lastCreatedAt, size));
    }

    @GetMapping("likes")
    public ResponseEntity<FeedPageResponse> getLikedPostsByUserId(
            @RequestParam(required = false) UUID userId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) LocalDateTime lastCreatedAt,
            @RequestParam(defaultValue = "10") int size) {

        User user = userService.getUserById(userId);
        if (user == null) {
            return ResponseEntity.notFound().build();
        } else if (!userId.equals(userDetails.getUserId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(postService.getLikedPostsByUserId(userDetails.getUserId(), lastCreatedAt, size));
    }

    @GetMapping("bookmarks")
    public ResponseEntity<FeedPageResponse> getBookmarkedPostsByUserId(
            @RequestParam(required = false) UUID userId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) LocalDateTime lastCreatedAt,
            @RequestParam(defaultValue = "10") int size) {

        User user = userService.getUserById(userId);
        if (user == null) {
            System.out.println("User not found with ID: " + userId);
            return ResponseEntity.notFound().build();
        } else if (!userId.equals(userDetails.getUserId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(postService.getBookmarkedPostsByUserId(userDetails.getUserId(), lastCreatedAt, size));
    }

    @PostMapping("follow/{id}")
    public ResponseEntity<UserDTO> followUser(
            @PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User userToFollow = userService.getUserById(id);
        if (userToFollow == null) {
            return ResponseEntity.notFound().build();
        }

        String response = followService.followUser(userService.getUserById(userDetails.getUserId()), userToFollow);

        if (response.contains("Already following")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        } else if (response.contains("Cannot follow yourself")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        } else if (response.contains("User not found")) {
            return ResponseEntity.notFound().build();
        } else if (!response.contains("Followed successfully")) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }

        return ResponseEntity.ok(entityToDto.convertToUserDTO(userDetails, userService.getUserById(id)));
    }

    @PostMapping("unfollow/{id}")
    public ResponseEntity<UserDTO> unfollowUser(
            @PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User userToUnfollow = userService.getUserById(id);
        if (userToUnfollow == null) {
            return ResponseEntity.notFound().build();
        }

        String response = followService.unfollowUser(userService.getUserById(userDetails.getUserId()), userToUnfollow);

        if (response.contains("Not following")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        } else if (response.contains("Cannot unfollow yourself")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        } else if (response.contains("User not found")) {
            return ResponseEntity.notFound().build();
        } else if (!response.contains("Unfollowed successfully")) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }

        return ResponseEntity.ok(entityToDto.convertToUserDTO(userDetails, userService.getUserById(id)));
    }

    @PostMapping("delete")
    public ResponseEntity<String> deleteAccount(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        User existingUser = userService.getUserById(userDetails.getUserId());
        if (existingUser == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        }

        postService.deletePostsByAuthorId(existingUser.getId());
        userService.deleteUser(existingUser);
        return ResponseEntity.ok("Account deleted successfully");
    }
}