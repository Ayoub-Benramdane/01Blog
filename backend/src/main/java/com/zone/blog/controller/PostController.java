package com.zone.blog.controller;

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
import org.springframework.web.bind.annotation.RestController;

import com.zone.blog.config.CustomUserDetails;
import com.zone.blog.dto.request.LikeRequest;
import com.zone.blog.dto.request.PostRequest;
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
        return postService.getPostById(id, userDetails.getUserId());
    }

    @PostMapping("/create_post")
    public ResponseEntity<FeedResponse> createPost(@Valid @ModelAttribute PostRequest postData) {
        return postService.createPost(postData);
    }

    @PutMapping("edit")
    public ResponseEntity<FeedResponse> updatePost(@Valid @ModelAttribute PostRequest postData) {
        return postService.updatePost(postData);
    }

    @PostMapping("/like")
    public ResponseEntity<FeedResponse> likePost(@Valid @RequestBody LikeRequest likeRequest) {
        return postService.likePost(UUID.fromString(likeRequest.getPostId()), UUID.fromString(likeRequest.getUserId()));
    }
    
    @PostMapping("/bookmark")
    public ResponseEntity<FeedResponse> bookmarkPost(@Valid @RequestBody UUID postId, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return postService.bookmarkPost(postId, userDetails.getUserId());
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deletePost(@PathVariable UUID id, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return postService.deletePost(id, userDetails);
    }

    @GetMapping("/explore")
    public ResponseEntity<FeedPageResponse> explore(
            @org.springframework.web.bind.annotation.RequestParam(defaultValue = "0") int page,
            @org.springframework.web.bind.annotation.RequestParam(defaultValue = "10") int size,
            @org.springframework.web.bind.annotation.RequestParam(required = false) String filter,
            @org.springframework.web.bind.annotation.RequestParam(required = false) Long category,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        UUID userId = userDetails == null ? null : userDetails.getUserId();
        return ResponseEntity.ok(postService.getExplorePosts(filter, category, userId, page, size));
    }
}
