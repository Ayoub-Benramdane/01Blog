package com.zone.blog.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.zone.blog.config.CustomUserDetails;
import com.zone.blog.dto.response.NotificationDTO;
import com.zone.blog.service.NotificationService;



@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<NotificationDTO> getNotifications(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return notificationService.getNotifications(userDetails);
    }

    @GetMapping("unread_count")
    public int getUnreadCount(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return notificationService.getUnreadCount(userDetails);
    }
    
    @PostMapping("mark_as_read/{id}")
    public Void markAsRead(@PathVariable Long id, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return notificationService.markAsRead(id, userDetails);
    }
    
    @PostMapping("mark_all_as_read")
    public Void markAllAsRead(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return notificationService.markAllAsRead(userDetails);
    }
}
