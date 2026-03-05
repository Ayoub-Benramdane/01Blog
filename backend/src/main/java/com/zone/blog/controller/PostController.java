package com.zone.blog.controller;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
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
import com.zone.blog.dto.request.LikeRequest;
import com.zone.blog.dto.request.PostRequest;
import com.zone.blog.dto.request.ReportRequest;
import com.zone.blog.dto.response.FeedPageResponse;
import com.zone.blog.dto.response.FeedResponse;
import com.zone.blog.service.PostService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/posts/")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping("/post/{id}")
    public ResponseEntity<FeedResponse> getPostById(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(postService.getPostById(id, userDetails));
    }

    @PostMapping("/create_post")
    public ResponseEntity<FeedResponse> createPost(@Valid @ModelAttribute PostRequest postData) {
        return ResponseEntity.ok(postService.createPost(postData));
    }

    @PutMapping("edit")
    public ResponseEntity<FeedResponse> updatePost(@Valid @ModelAttribute PostRequest postData) {
        return ResponseEntity.ok(postService.updatePost(postData));
    }

    @PostMapping("/like")
    public ResponseEntity<FeedResponse> likePost(@Valid @RequestBody LikeRequest likeRequest) {
        return ResponseEntity.ok(postService.likePost(UUID.fromString(likeRequest.getPostId()),
                UUID.fromString(likeRequest.getUserId())));
    }

    @PostMapping("/bookmark")
    public ResponseEntity<FeedResponse> bookmarkPost(@Valid @RequestBody UUID postId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(postService.bookmarkPost(postId, userDetails));
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deletePost(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(postService.deletePost(id, userDetails));
    }

    @PostMapping("report")
    public ResponseEntity<String> reportPost(@Valid @RequestBody ReportRequest reportRequest,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity
                .ok(postService.reportPost(reportRequest.getPostId(), reportRequest.getReason(), userDetails));
    }

    @GetMapping("/explore")
    public ResponseEntity<FeedPageResponse> explore(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String filter,
            @RequestParam(required = false) Long category,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(postService.getExplorePosts(filter, category, userDetails, page, size));
    }
}
