package com.zone.blog.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.zone.blog.config.CustomUserDetails;
import com.zone.blog.dto.response.FeedResponse;
import com.zone.blog.dto.response.UserDTO;
import com.zone.blog.dto.response.admin.AdminDashboardReportResponse;
import com.zone.blog.dto.response.admin.AdminDashboardStatsResponse;
import com.zone.blog.service.AdminService;

@RestController
@RequestMapping("/api/admin/dashboard")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminDashboardStatsResponse> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> getUsers(
            @RequestParam(required = false, defaultValue = "all") String status,
            @RequestParam(required = false) String search,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(adminService.getUsers(status, search, userDetails));
    }

    @GetMapping("/posts")
    public ResponseEntity<List<FeedResponse>> getPosts(
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(adminService.getPosts(search));
    }

    @GetMapping("/reports")
    public ResponseEntity<List<AdminDashboardReportResponse>> getReports(
            @RequestParam(required = false, defaultValue = "all") String status) {
        return ResponseEntity.ok(adminService.getReports(status));
    }

    @PutMapping("/users/{userId}/ban")
    public ResponseEntity<String> banUser(@PathVariable UUID userId) {
        adminService.banUser(userId);
        return ResponseEntity.ok("User banned successfully");
    }

    @PutMapping("/users/{userId}/unban")
    public ResponseEntity<String> unbanUser(@PathVariable UUID userId) {
        adminService.unbanUser(userId);
        return ResponseEntity.ok("User unbanned successfully");
    }

    @PutMapping("/posts/{id}/hide")
    public ResponseEntity<String> hidePost(@PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(adminService.hidePost(id, userDetails));
    }
    
    @PutMapping("/users/{userId}/delete")
    public ResponseEntity<String> deleteUser(@PathVariable UUID userId) {
        adminService.deleteUser(userId);
        return ResponseEntity.ok("User deleted successfully");
    }

    @DeleteMapping("/posts/{postId}")
    public ResponseEntity<String> deletePost(@PathVariable UUID postId) {
        adminService.deletePost(postId);
        return ResponseEntity.ok("Post deleted successfully");
    }

    @PutMapping("/reports/{reportId}/resolve")
    public ResponseEntity<String> resolveReport(@PathVariable Long reportId) {
        adminService.resolveReport(reportId);
        return ResponseEntity.ok("Report resolved successfully");
    }
}
