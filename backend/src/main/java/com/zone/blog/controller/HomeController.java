package com.zone.blog.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.zone.blog.config.CustomUserDetails;
import com.zone.blog.dto.response.CategoryDTO;
import com.zone.blog.dto.response.FeedPageResponse;
import com.zone.blog.repository.CategoryRepository;
import com.zone.blog.service.CategoryService;
import com.zone.blog.service.PostService;
import com.zone.blog.service.SeedDatabase;


@RestController
@RequestMapping("/api/home/")
public class HomeController {

    private final SeedDatabase seedDatabase;

    private final CategoryRepository categoryRepository;

    private final PostService postService;
    private final CategoryService categoryService;

    public HomeController(PostService postService, CategoryService categoryService, CategoryRepository categoryRepository, SeedDatabase seedDatabase) {
        this.postService = postService;
        this.categoryService = categoryService;
        this.categoryRepository = categoryRepository;
        this.seedDatabase = seedDatabase;
    }

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDTO>> getAllCategories() {
        if (categoryRepository.count() == 0) {
            seedDatabase.seedCategories();
        }
        return ResponseEntity.ok(categoryService.getAllCategories());
    }

    @GetMapping("/top-categories")
    public ResponseEntity<List<CategoryDTO>> getTopCategories() {
        if (categoryRepository.count() == 0) {
            seedDatabase.seedCategories();
        }
        return ResponseEntity.ok(categoryService.getTopCategories());
    }    

    @GetMapping("/feed")
    public ResponseEntity<FeedPageResponse> getFeedPosts(@AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) LocalDateTime lastCreatedAt,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(postService.getFeedPosts(userDetails, lastCreatedAt, size));
    }
}